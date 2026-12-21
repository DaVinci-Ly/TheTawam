#!/usr/bin/perl
# Trim fully transparent margins from an 8-bit RGBA (or gray+alpha) PNG, keeping a small padding.
# Usage: trim.pl in.png out.png [pad]
use strict; use warnings; use Compress::Zlib;
my ($in,$out,$pad)=@ARGV; $pad//=4;
open my $fh,'<:raw',$in or die "$in: $!"; local $/; my $d=<$fh>; close $fh;
die "not png" unless substr($d,0,8) eq "\x89PNG\r\n\x1a\n";
my $p=8; my ($w,$h,$bd,$ct,$il); my $idat='';
while($p<length $d){ my $len=unpack('N',substr($d,$p,4)); my $t=substr($d,$p+4,4); my $c=substr($d,$p+8,$len);
  if($t eq 'IHDR'){ ($w,$h,$bd,$ct,undef,undef,$il)=unpack('NNCCCCC',$c); } elsif($t eq 'IDAT'){ $idat.=$c; } $p+=12+$len; }
die "need 8-bit non-interlaced RGBA/GA (ct=$ct bd=$bd il=$il)" unless $bd==8 && !$il && ($ct==6||$ct==4);
my $bpp=$ct==6?4:2; my $rl=$w*$bpp; my $raw=uncompress($idat); die "zlib" unless defined $raw;
my @rows; my $prev="\0"x$rl; my $pos=0;
for my $y(0..$h-1){ my $f=ord substr($raw,$pos,1); my @r=unpack('C*',substr($raw,$pos+1,$rl)); $pos+=$rl+1; my @pv=unpack('C*',$prev);
  if($f==1){ for my $i($bpp..$#r){$r[$i]=($r[$i]+$r[$i-$bpp])&255} }
  elsif($f==2){ for my $i(0..$#r){$r[$i]=($r[$i]+$pv[$i])&255} }
  elsif($f==3){ for my $i(0..$#r){my $a=$i>=$bpp?$r[$i-$bpp]:0; $r[$i]=($r[$i]+int(($a+$pv[$i])/2))&255} }
  elsif($f==4){ for my $i(0..$#r){my $a=$i>=$bpp?$r[$i-$bpp]:0; my $b=$pv[$i]; my $c=$i>=$bpp?$pv[$i-$bpp]:0; my $pp=$a+$b-$c; my($pa,$pb,$pc)=(abs($pp-$a),abs($pp-$b),abs($pp-$c)); $r[$i]=($r[$i]+(($pa<=$pb&&$pa<=$pc)?$a:($pb<=$pc?$b:$c)))&255} }
  $prev=pack('C*',@r); push @rows,$prev; }
my ($x0,$y0,$x1,$y1)=($w,$h,-1,-1); my $thr=10;
for my $y(0..$h-1){ my @r=unpack('C*',$rows[$y]); for(my $x=0;$x<$w;$x++){ if($r[$x*$bpp+$bpp-1]>$thr){ $x0=$x if $x<$x0; $x1=$x if $x>$x1; $y0=$y if $y<$y0; $y1=$y if $y>$y1; } } }
die "empty" if $x1<0;
$x0=$x0-$pad<0?0:$x0-$pad; $y0=$y0-$pad<0?0:$y0-$pad; $x1=$x1+$pad>=$w?$w-1:$x1+$pad; $y1=$y1+$pad>=$h?$h-1:$y1+$pad;
my $nw=$x1-$x0+1; my $nh=$y1-$y0+1; my $nr='';
for my $y($y0..$y1){ $nr.="\0".substr($rows[$y],$x0*$bpp,$nw*$bpp); }
sub chunk{ my($t,$b)=@_; pack('N',length $b).$t.$b.pack('N',crc32($t.$b)) }
open my $o,'>:raw',$out or die $!; print $o "\x89PNG\r\n\x1a\n".chunk('IHDR',pack('NNCCCCC',$nw,$nh,8,$ct,0,0,0)).chunk('IDAT',compress($nr,9)).chunk('IEND',''); close $o;
print "$in: ${w}x$h -> ${nw}x$nh (crop $x0,$y0)\n";
