#!/usr/bin/perl
# يجمّع صفحات src/pages في site/ مع الأجزاء المشتركة من src/partials
#   <!--#include name-->  يُستبدل بمحتوى src/partials/name.html (متداخل)
#   {{root}}             يُستبدل بالمسار النسبي لجذر الموقع ("" أو "../")
#   data-nav="X"         يأخذ aria-current="page" إن كانت الصفحة <body data-page="X">
use strict; use warnings; use File::Find; use File::Path qw(make_path); use File::Basename;
binmode STDOUT, ':utf8';
my $root = dirname(dirname(__FILE__));
my $src = "$root/src/pages"; my $parts = "$root/src/partials"; my $out = "$root/site";

sub slurp { my $f = shift; open my $h, '<:utf8', $f or die "$f: $!"; local $/; my $c = <$h>; close $h; return $c; }
sub expand { my ($html, $depth) = @_; die "include loop" if $depth > 8;
  $html =~ s{<!--#include\s+([\w-]+)\s*-->}{ my $p = "$parts/$1.html"; -f $p ? expand(slurp($p), $depth + 1) : die "missing partial $1" }ge;
  return $html; }

my @pages; find(sub { push @pages, $File::Find::name if /\.html$/ }, $src);
for my $page (sort @pages) {
  (my $rel = $page) =~ s{^\Q$src\E/}{};
  my $depth = () = $rel =~ m{/}g;
  # صفحة 404 تنعرض على أي رابط غلط (مثلاً /works/xyz)، فروابطها لازم تبدا من جذر الموقع
  my $prefix = $rel eq '404.html' ? '/' : '../' x $depth;
  my $html = expand(slurp($page), 0);
  $html =~ s/\{\{root\}\}/$prefix/g;
  # بطاقة المشاركة (واتساب وفيسبوك): من <title> والوصف، والصورة img/share/<اسم الصفحة>.jpg
  { my $base = 'https://thetawam.ly/';
    my ($t) = $html =~ m{<title>(.*?)</title>}s; my ($d) = $html =~ m{<meta name="description" content="([^"]*)"};
    # works/index.html → صورة works.jpg ورابط /works/
    (my $name = $rel eq 'works/index.html' ? 'works' : basename($rel)) =~ s/\.html$//;
    (my $path = $rel) =~ s{(^|/)index\.html$}{$1}; my $url = $base . $path;
    my $img = -f "$out/img/share/$name.jpg" ? "${base}img/share/$name.jpg" : "${base}img/share/index.jpg";
    my $og = join "\n",
      qq{<link rel="canonical" href="$url">},
      qq{<meta property="og:type" content="website">},
      qq{<meta property="og:site_name" content="فريق التوأم">},
      qq{<meta property="og:locale" content="ar_LY">},
      qq{<meta property="og:url" content="$url">},
      qq{<meta property="og:title" content="$t">},
      qq{<meta property="og:description" content="$d">},
      qq{<meta property="og:image" content="$img">},
      qq{<meta property="og:image:width" content="1200">},
      qq{<meta property="og:image:height" content="630">},
      qq{<meta name="twitter:card" content="summary_large_image">};
    $html =~ s{(<meta name="description"[^>]*>)}{$1\n$og} if defined $t && defined $d && $html !~ /name="robots" content="noindex/; }
  if ($html =~ /<body[^>]*\bdata-page="([\w-]+)"/) { my $p = $1; $html =~ s/data-nav="\Q$p\E"/data-nav="$p" aria-current="page"/g; }
  my $dest = "$out/$rel"; make_path(dirname($dest));
  open my $o, '>:utf8', $dest or die "$dest: $!"; print $o $html; close $o;
  print "built $rel\n";
}
