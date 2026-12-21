# فحص الموقع المبني: روابط وصور ناقصة، alt، أبعاد الصور، المعرّفات المكررة، الروابط الداخلية، العناوين
# ruby tools/check.rb
Dir.chdir(File.expand_path("../site", __dir__))
problems = 0
report = ->(msg) { puts msg; problems += 1 }
site = Dir.pwd
# رابط يبدا بـ / يعني من جذر الموقع (زي صفحة 404)، مش من جذر القرص
loc = ->(u, dir) { u.start_with?("/") ? File.join(site, u) : File.expand_path(u, dir) }

Dir["**/*.html"].sort.each do |pg|
  h = File.read(pg, encoding: "UTF-8")
  dir = File.expand_path(File.dirname(pg))
  ids = h.scan(/\bid="([^"]+)"/).flatten

  h.scan(/(?:src|href)="([^"]+)"/).flatten.uniq.each do |u|
    next if u =~ /\A(https?:|mailto:|tel:|data:|javascript:|#)/
    path = u.sub(/[?#].*\z/, "")
    report.("MISSING   #{pg}: #{u}") unless File.exist?(loc.(path, dir))
  end
  h.scan(/url\(["']?([^"')]+)/).flatten.uniq.each do |u|
    next if u.start_with?("data:")
    report.("MISSING   #{pg} (style): #{u}") unless File.exist?(loc.(u, dir))
  end
  h.scan(/<img\b[^>]*>/).each do |t|
    next if t.include?("lightbox__img")
    report.("NO ALT    #{pg}: #{t[0, 100]}") unless t =~ /\balt="/
    report.("NO SIZE   #{pg}: #{t[0, 100]}") unless t =~ /\bwidth="/ && t =~ /\bheight="/
  end
  (ids.select { |i| ids.count(i) > 1 }).uniq.each { |i| report.("DUP ID    #{pg}: #{i}") }
  h.scan(/aria-(?:labelledby|describedby|controls)="([^"]+)"/).flatten.each do |i|
    report.("BAD REF   #{pg}: #{i}") unless ids.include?(i)
  end
  h.scan(/href="#([^"]+)"/).flatten.uniq.each { |i| report.("BAD ANCHOR #{pg}: ##{i}") unless ids.include?(i) }
  h.scan(/href="([^"#]+\.html)#([^"]+)"/).uniq.each do |file, anchor|
    target = loc.(file, dir)
    next unless File.exist?(target)
    report.("BAD ANCHOR #{pg}: #{file}##{anchor}") unless File.read(target, encoding: "UTF-8").include?(%(id="#{anchor}"))
  end
  h1 = h.scan(/<h1\b/).size
  report.("H1 x#{h1}    #{pg}") unless h1 == 1
  report.("NO LANG   #{pg}") unless h =~ /<html lang="ar" dir="rtl">/
  report.("NO DESC   #{pg}") unless h =~ /<meta name="description"/
  levels = h.scan(/<h([1-6])\b/).flatten.map(&:to_i)
  levels.each_cons(2) { |a, b| report.("H SKIP    #{pg}: h#{a} -> h#{b}") if b > a + 1 }
  puts "ok        #{pg}  (#{h[/<title>(.*?)<\/title>/, 1]})"
end
puts problems.zero? ? "\nلا مشاكل" : "\n#{problems} مشكلة"
