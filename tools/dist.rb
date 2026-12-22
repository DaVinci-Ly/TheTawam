# نسخة النشر: ينسخ site/ إلى dist/ ويجهّزها لـ Cloudflare Pages
#   LANG=en_US.UTF-8 ruby tools/dist.rb
# - روابط نظيفة بدون .html (Cloudflare يحوّل x.html إلى x، فالرابط القديم يكلّف تحويلة في كل ضغطة)
# - _headers (التخزين المؤقت والأمان) و robots.txt و sitemap.xml
# نسخة site/ تبقى زي ما هي للتجربة على الجهاز
require "fileutils"
require "digest"

ROOT = File.expand_path("..", __dir__)
SITE = File.join(ROOT, "site")
DIST = File.join(ROOT, "dist")
BASE = "https://thetawam.ly/"

system("perl", File.join(ROOT, "tools/build.pl"), out: File::NULL) or abort "build failed"
FileUtils.rm_rf(DIST)
FileUtils.cp_r(SITE, DIST)
Dir.glob(File.join(DIST, "**/.DS_Store"), File::FNM_DOTMATCH).each { |f| File.delete(f) }

# x.html → x ، و dir/index.html → dir/
def pretty(url)
  return url if url =~ /\A(mailto:|tel:|data:|javascript:|#)/
  return url if url =~ /\Ahttps?:/ && !url.start_with?(BASE)
  path, frag = url.split("#", 2)
  return url unless path.end_with?(".html")
  path = path.sub(/(\A|\/)index\.html\z/, '\1').sub(/\.html\z/, "")
  path = "./" if path.empty? && frag.nil?
  frag ? "#{path}##{frag}" : path
end

pages = Dir.glob(File.join(DIST, "**/*.html")).sort
pages.each do |f|
  h = File.read(f, encoding: "UTF-8")
  h = h.gsub(/(\b(?:href|content)=")([^"]*\.html(?:#[^"]*)?)(")/) { "#{$1}#{pretty($2)}#{$3}" }
  # بصمة المحتوى في رابط css/js: لما يتغيّر الملف يتغيّر رابطه، فما يخلطش المتصفح صفحة جديدة مع تنسيق قديم
  h = h.gsub(/(\b(?:href|src)=")((?:\.\.\/)*|\/)((?:css|js)\/[^"?]+\.(?:css|js))"/) do
    "#{$1}#{$2}#{$3}?v=#{Digest::MD5.file(File.join(DIST, $3)).hexdigest[0, 8]}\""
  end
  File.write(f, h)
end

File.write(File.join(DIST, "_headers"), <<~H)
  /*
    X-Content-Type-Options: nosniff
    Referrer-Policy: strict-origin-when-cross-origin
    X-Frame-Options: SAMEORIGIN
    Permissions-Policy: camera=(), microphone=(), geolocation=()

  /fonts/*
    Cache-Control: public, max-age=31536000, immutable

  /img/*
    Cache-Control: public, max-age=86400
H

urls = pages.map { |f| f.sub("#{DIST}/", "") }.reject { |r| r == "404.html" }
             .map { |r| BASE + r.sub(/(\A|\/)index\.html\z/, '\1').sub(/\.html\z/, "") }
             .sort_by { |u| [u == BASE ? 0 : u.end_with?("/") ? 1 : 2, u] }
File.write(File.join(DIST, "sitemap.xml"), <<~X)
  <?xml version="1.0" encoding="UTF-8"?>
  <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  #{urls.map { |u| "  <url><loc>#{u}</loc></url>" }.join("\n")}
  </urlset>
X
File.write(File.join(DIST, "robots.txt"), "User-agent: *\nAllow: /\n\nSitemap: #{BASE}sitemap.xml\n")

# فحص: ما يبقاش أي رابط داخلي ينتهي بـ .html
left = pages.flat_map { |f| File.read(f, encoding: "UTF-8").scan(/href="([^"]*\.html[^"]*)"/).flatten.map { |u| "#{f.sub(DIST + '/', '')}: #{u}" } }
puts left.empty? ? "روابط نظيفة: تمام" : left
size = Dir.glob(File.join(DIST, "**/*")).select { |f| File.file?(f) }
puts "dist: #{size.size} ملف، #{(size.sum { |f| File.size(f) } / 1024.0 / 1024).round(1)} ميغا"
puts urls
