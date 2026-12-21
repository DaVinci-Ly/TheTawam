#!/usr/bin/env ruby
# لقطات شاشة دقيقة بمحاكاة هاتف حقيقي عبر بروتوكول DevTools في كروم.
# الاستعمال:
#   ruby tools/cdp.rb URL OUT [WIDTH=390] [HEIGHT=844] [SCALE=2] [MODE=viewport|full] [SCROLLY=0] [WAIT_MS=900] [JS]
# - viewport: لقطة لما يظهر في الشاشة بعد التمرير لـ SCROLLY
# - full: الصفحة كاملة
# - JS: كود اختياري يتنفذ قبل اللقطة (مثلاً ضغط زر)
require 'socket'; require 'json'; require 'net/http'; require 'base64'; require 'securerandom'; require 'uri'

url, out = ARGV[0], ARGV[1]
w = (ARGV[2] || 390).to_i; h = (ARGV[3] || 844).to_i; scale = (ARGV[4] || 2).to_f
mode = ARGV[5] || 'viewport'; scroll_y = (ARGV[6] || 0).to_i; wait_ms = (ARGV[7] || 900).to_i; js = ARGV[8]
mobile = w < 900

CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
PORT = 9333
def up?; Net::HTTP.get(URI("http://127.0.0.1:#{PORT}/json/version")) rescue nil; end
unless up?
  pid = spawn(CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
              "--remote-debugging-port=#{PORT}", '--user-data-dir=/tmp/tawam-cdp', '--allow-file-access-from-files',
              '--window-size=1400,1000', 'about:blank', out: '/dev/null', err: '/dev/null')
  Process.detach(pid)
  50.times { break if up?; sleep 0.1 }
end

req = Net::HTTP::Put.new(URI("http://127.0.0.1:#{PORT}/json/new?about:blank"))
target = JSON.parse(Net::HTTP.start('127.0.0.1', PORT) { |hh| hh.request(req) }.body)
ws_url = URI(target['webSocketDebuggerUrl'])

# ---- WebSocket بسيط
sock = TCPSocket.new(ws_url.host, ws_url.port)
key = Base64.strict_encode64(SecureRandom.random_bytes(16))
sock.write("GET #{ws_url.path} HTTP/1.1\r\nHost: #{ws_url.host}:#{ws_url.port}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: #{key}\r\nSec-WebSocket-Version: 13\r\n\r\n")
while (line = sock.gets) && line != "\r\n"; end

def ws_send(sock, text)
  data = text.b; mask = SecureRandom.random_bytes(4); len = data.bytesize
  hdr = [0x81].pack('C')
  hdr << (len < 126 ? [0x80 | len].pack('C') : len < 65536 ? [0x80 | 126, len].pack('Cn') : [0x80 | 127, len].pack('CQ>'))
  masked = data.bytes.each_with_index.map { |b, i| b ^ mask.getbyte(i % 4) }.pack('C*')
  sock.write(hdr + mask + masked)
end
def ws_read(sock)
  msg = ''.b
  loop do
    b1, b2 = sock.read(2).unpack('CC'); fin = b1 & 0x80 != 0; len = b2 & 0x7f
    len = sock.read(2).unpack1('n') if len == 126
    len = sock.read(8).unpack1('Q>') if len == 127
    msg << sock.read(len)
    return msg.force_encoding('UTF-8') if fin
  end
end

$id = 0
def call(sock, method, params = {})
  $id += 1; my = $id
  ws_send(sock, { id: my, method: method, params: params }.to_json)
  loop do
    m = JSON.parse(ws_read(sock))
    if m['id'] == my
      raise "#{method}: #{m['error']}" if m['error']
      return m['result']
    end
    note(m)
  end
end
$errs = []
def note(m)
  return unless m['method']
  $events << m['method']
  p = m['params'] || {}
  case m['method']
  when 'Runtime.exceptionThrown' then d = p['exceptionDetails']; $errs << "JS: #{(d['exception'] || {})['description'] || d['text']} @#{d['lineNumber']}"
  when 'Runtime.consoleAPICalled' then $errs << "console.#{p['type']}: #{(p['args'] || []).map { |a| a['value'] || a['description'] }.join(' ')}" if %w[error warning assert].include?(p['type'])
  when 'Log.entryAdded' then e = p['entry']; $errs << "#{e['level']}: #{e['text']} #{e['url']}" if %w[error warning].include?(e['level'])
  end
end
$events = []

call(sock, 'Page.enable'); call(sock, 'Runtime.enable'); call(sock, 'Log.enable'); call(sock, 'Network.enable'); call(sock, 'Network.setCacheDisabled', { cacheDisabled: true })
call(sock, 'Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: scale, mobile: mobile, screenWidth: w, screenHeight: h })
call(sock, 'Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }) if ENV['REDUCE']
call(sock, 'Emulation.setTouchEmulationEnabled', mobile ? { enabled: true, maxTouchPoints: 5 } : { enabled: false })
call(sock, 'Emulation.setCPUThrottlingRate', { rate: ENV['CPU'].to_f }) if ENV['CPU']
call(sock, 'Page.navigate', { url: url })
deadline = Time.now + 15
until $events.include?('Page.loadEventFired') || Time.now > deadline
  note(JSON.parse(ws_read(sock)))
end
call(sock, 'Runtime.evaluate', { expression: 'document.fonts.ready.then(()=>1)', awaitPromise: true })
call(sock, 'Runtime.evaluate', { expression: "window.scrollTo(0,#{scroll_y})" }) if scroll_y > 0
call(sock, 'Runtime.evaluate', { expression: js, awaitPromise: true }) if js && !js.empty?
sleep wait_ms / 1000.0

if mode == 'full'
  hgt = call(sock, 'Runtime.evaluate', { expression: 'Math.ceil(document.documentElement.scrollHeight)', returnByValue: true })['result']['value']
  call(sock, 'Emulation.setDeviceMetricsOverride', { width: w, height: hgt, deviceScaleFactor: scale, mobile: mobile, screenWidth: w, screenHeight: h })
  sleep 0.6
  shot = call(sock, 'Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })
else
  shot = call(sock, 'Page.captureScreenshot', { format: 'png' })
end
File.binwrite(out, Base64.decode64(shot['data']))
info = call(sock, 'Runtime.evaluate', { expression: '[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight,devicePixelRatio].join(" ")', returnByValue: true })['result']['value']
Net::HTTP.get(URI("http://127.0.0.1:#{PORT}/json/close/#{target['id']}")) rescue nil
$errs.uniq.each { |e| puts "  ! #{e}" }
puts "#{out}  [vw vh scrollW scrollH dpr: #{info}]"
