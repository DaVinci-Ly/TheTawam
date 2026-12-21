# يشيل النقاط من النصوص العربية الظاهرة (مرة وحدة، بطلب يوسف)
#   نهاية العنصر: تنحذف | بين جملتين: سطر جديد <br> | داخل الخصائص: فاصلة
DOT = /(?<=[\p{Arabic}”»؟!)])\.(?!\d)/
ATTR = /\b(alt|content|aria-label|data-caption|data-msg|data-def|title)="([^"]*)"/
changed = 0
Dir[File.expand_path("../src/**/*.html", __dir__)].sort.each do |f|
  h = File.read(f, encoding: "UTF-8")
  parts = h.split(/(<[^>]+>)/)
  parts.each_with_index do |p, i|
    if p.start_with?("<")
      parts[i] = p.gsub(ATTR) { k, v = $1, $2; v2 = v.gsub(/#{DOT}\s+/, "، ").sub(/#{DOT}\s*\z/, ""); %(#{k}="#{v2}") }
    else
      nxt = parts[(i + 1)..].find { |q| !q.start_with?("<") && !q.strip.empty? } # النص اللي بعده
      closes = parts[i + 1].to_s =~ /\A<\/(p|li|span|h\d|blockquote|dd|figcaption|div|a|button)>/
      parts[i] = p.gsub(/#{DOT}(\s*)\z/) { closes ? "" : "<br>" }.gsub(/#{DOT}\s+(?=\S)/, "<br>")
    end
  end
  out = parts.join
  next if out == h
  changed += 1
  File.write(f, out)
  puts File.basename(f)
end
puts "ملفات تعدّلت: #{changed}"
