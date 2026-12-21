# فحص الكتابة: نقطة في آخر العناوين والأزرار، فواصل كثيرة، والقوائم الثلاثية (علامة كتابة آلية)
# ruby tools/copycheck.rb
Dir.chdir(File.expand_path("../site", __dir__))
strip = ->(s) { s.gsub(/<[^>]+>/, " ").gsub(/&[a-z]+;/, " ").gsub(/\s+/, " ").strip }
Dir["**/*.html"].sort.each do |pg|
  h = File.read(pg, encoding: "UTF-8").gsub(/<(script|style|svg)\b.*?<\/\1>/m, "")
  puts "=== #{pg}"
  h.scan(/<(h[1-6]|button|a|dt|dd|figcaption|summary)\b[^>]*>(.*?)<\/\1>/m).each do |tag, inner|
    t = strip.(inner)
    puts "  نقطة في #{tag}: #{t}" if t =~ /\.\z/ && t !~ /ميزون\.\z/
  end
  h.scan(/<(p|li|span|b|dd|blockquote)\b[^>]*>([^<]{12,})</).each do |tag, inner|
    t = strip.(inner)
    n = t.count("،")
    puts "  #{n} فواصل (#{tag}): #{t[0, 140]}" if n >= 3
    puts "  ثلاثية (#{tag}): #{t[0, 140]}" if t =~ /[^،.]{2,40}، [^،.]{2,40}، و[^،.]{2,40}/
    puts "  نقطة وسط فقرة قصيرة (#{tag}): #{t[0, 140]}" if t.length < 60 && t =~ /\.\z/ && t !~ /ميزون\.\z/
  end
end
