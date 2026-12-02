(function(r,f){typeof exports==='object'?module.exports=f(r):r.__agCsPulseVialBridge=f(r)})(globalThis,function(G){'use strict';let N=null,T1='true',SP='span',DV='div',V0='vial',B0='bar',BK0='blocked',GM='gemini',CL2='claude',EM='—',CL0='class',ST='style',PV0='pv-',Z=s=>s.split('|'),D='data-',DW=D+'warn',DT=D+'dragging',HQ0=D+'has-quota',IC='includeConversations',CN0='conversationId',RM0='remaining',MT0='maxTokens',RI0='resetInMs',GM0='getMetrics',TU='taskUsage',FC='firstChild',CH='childList',AT0='attributes',AF0='attributeFilter',TC='textContent',DS0='getDebugState',K=D+'ag-cs-',CX='context-',QT='quota-',VL=V0+'-',PT='pointer',PM=PT+'move',PD=PT+'down',LY=D+'layout',FS='flex-shrink',HD='hidden',CL='click',PE=PT+'enter',W5='5h',CP='/compact',WW='weekly',TL0=Z('low|tight|ok|idle'),FW=Z('five|week'),SK='agCs.pulseVialMode.v1',BK='__agCsPulseBridgeInst',EB='__agPulseExternalBridge',MK='__agPrismMetrics',HID='ag-pulse-status-bar',P=D+'ag-pulse-',SA=K+'pulse-style',S1=`[${SA}="1"]`,IA=K+'pulse-injected',WB=K+'win-blur',CI=D+'cascade-id',C1=`[${CI}]`,AW=D+'pv-warn',AC=P+'vial-mode',HA=Z('mode|motion|light|preset|crit|pal|accent|corners|qstyle').map(x=>D+'pv-'+x),[AH,AM,AL,AP,AR,AK,AA,AO,AQ]=HA,KS=Z('motion|light-preset|telemetry|palette|accent|corners|code-font|target-fps|lang|ignore-rm|quota-bar').map(x=>K+x),[MO,LP,TL,PL,AT,CN,CF,TF,LG,IR,QB]=KS,A1='aria-',A2=A1+'pressed',TI=t=>`[${D}testid="${t}"]`,G0=/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i,LRE=/(?:^|\s)(?:theme-light|light-theme|light)(?:\s|$)/,C2=/claude|anthropic/i,C3=/claude|anthropic|sonnet|opus|haiku|gpt|openai/i,IDS=Z(CX+'percent|tps|'+CX+'tokens|'+CX+'model|'+CX+'summary|five-balance|week-balance'),PV='scheme:scm,page:pg,background:bg,card:cd,card-end:ce,foreground:f,chip:ch,muted:mu,subtle:mu,label:lb,hover:hv,hover-text:f,accent:ac,emphasis:em,border:b,separator:d,track:t,control:ct,control-text:ch,menu:mn,selected:sl,ring:ac,ring-track:rt,dot:dt,success:ok,warning:wn,danger:er,shadow:sh,font:ui,font-mono:mo'.replace(/([^,]+):([^,]+),?/g,'--pulse-$1:var(--$2)!;'),K62="#%()*+,-./0123456789:;=>@ABCEFIJMPRSUVX[]abcdefghijklmnopqrstuvwxyz~",D0=Z(";--|px;|px |var(--|\"]|=\"|[data-|card|:is(|px}|bar|ing|2H|width:|.quota-|)D|Dc|5G|.$*|10px|ent|:#f|:#1|font|$0-size:|px!;|ight|ter|seg|px)|6H|border|$8-|tion|gap:|rgba(|$=15,23,42,.|#f59e0b|flex|:not(|pace|100%|grid|pv-|.$I|}$J|,$J|$Mq|:#0|ate|,K|L)|N1L|$=42,32,20,.|$Pq|none|track|#3186ff|trans|cache|top:|0 1|0!;|con|for|2G|H0 |5H| K|{$#|fil$4|;$;|$Mc|$epar$-|%,$t)|margin|#ffffff|pulse-|K$x|0 0 |.chip|.Y $~|blur(|line|.5px|:host|}?*(|color|?,:K|span|auto|wrap|age|ac)|50%|min|?4-$#|De|Dm|Dd|6G|H#000|4H|Kui);|Kb)|}T|siblZ|$(c|c$:|upd$U-|#plugin-?Edialog|:$b|.$c|$v-|?M$g|}?#|?-mu);|us?1|$A?I|trigger|select|#5cc6fc| strong|row|-?b|text-|0deg,|mode|back|{--|mono|px!}|over|:h?k|Dlb:#|10G|Kd)|O$I|?*(?p|$Mbtn|px$R|;$ei$:|.i$js-only)|s$oez)|:$w1|?,-mix(in srgb$V|?x?2 |;?-f)|white-s$C:no?0|?7u:#|?[ed|$R?b|}?ql$3$[|^)) |button| ^+|.style-toggle|hidden|[^.]|.group-|st-child|display|^2:|^3$A|^3in?(-$A|{^3$b|#34d399|opacity|.metric|visib|column|=true]|[aria-|inset|calc(|87171|align| .15s|round|block|left|^J:|radi|$9^Pus:|!;^R|c191|,1.0|255,|)!}.|:fir|head|:#FFFFFFD|Dbg|:1Hsolid |$8^d|G^e|^d?o|^e$y$8)|;^e?>|NtrueL|NYL|14$(|c$-er|$0:500 |G$1$,|$111G|$19$+|e$3:|h^r|$0-w^r600|^s2|let$4-spacZ:|anima$:|posi$::|.Y{$;|$=30,|dl.stats-$F|$Mhd|$6 satur$U(1|$Vem))|$ata|&)b|$jt$-|$m0;$9|?)/1|$9?,:|;&.|;?-lb)|?-wn)|$p?4(3|$q?I|#open-?U|#?U-$-ry|.?E?X|$j?d|#&7|) &8|?gdrop-$q:|$X?h|?kflow:|&=^.|?t:width .2|?+$B?u|)!?z|$B^/)|^8:|&E.|{&E|^>pressed|?gg^F|&M:|{&P|;&P|&PK|&Ut)|OlayoutN^Ied$X|-g^P$-(|?(ar&[|^R999|^R$*|?f^k|?(-^s1|{^xrelative|.&7hero|)!;&:| $Jwell&R|&Uct)|^e?>;&i|&Uhv)|?q&c|bottom|&m:|:cubic-bezier(.22,1|s allow-discrete|#94a3b83|justify-|&r&+:|s ease-| .14&tin,|cursor:|system|shadow|box-&x:|;&y^@ $hH|&z0$osp)|&y$z|&V&z1.5?:|&z0 $w|r:14pxD|Owarn|<*$[|OQN|}.Q::-webkit-scrollY|paddZ|<.:|{</|;</|G</|8<2|!<11|<20 |max-$#|$%details|,.36,1$(|085$(d:|06$(sh:|$.4f7fbD|$.5efe61|Dg0$/|{$0-family:|-9999$2|poin$4|&v<B|s:0 _$7|:$=37,99,235,.|$=68,52,32|$B[style*N|.$C-badge|<M$P$C|T<P)O$CN|{$F-area:1/|}@keyframes $I|hd$Ptl|.r$U-pill|$Itint,$d)|$km:$el$U|::be$ke{|,$yQ))|,.14),$z$hH||:?(ar(0,|langu?1|.<f-|<gop$:s|<h <g^+|07),$h?;3|#quota-?As|.colle?C-notice|$%se?C $%$c|?Eprogress-|,?F .?Eversions>div|$%$c ?J-|T#?U-dashboard,?F)|<q::?gdrop{|?+.nar?b) | ?gwards|?hscm:|?+$B?pl$3$[)|?qcornersNs|?qmo$:N|<xoff$X |?x$xacc$-) |)^)?ppresetNalabas$4$X|?F foo$4^,|^0menu|^:ility:|^4;$A-dire?C:^;|{')$r|;$F-templ$U-^;s:|^@ $z0 .|px,^A100vw - 24$6)|;^C-items:|'.^m;|'/$;|^R^AKcr) - |$=^X^X^X.0|>.^aZ|}&8Q'3&f|$)d^bce$.6f|c$)^bb:|^e$yseparator)!;|;^e?o;|{$1?n$0-w^r500;|^xabsolute;|':^M|:^z41,59,.|^~>div$B.?.?c)|^n10&-.3|&A) ?#&C~$~&C|&C{^w:$I|&F66;$1|}$E&I1|?#T?l,^>expanded^j)&R|0&S0 0;|&S$@1f|&P&]9?eKg0)$V|{'M?2| $Jqs&R&]9?e#d|$):&]16?e#1|}&8Q &f?c &8|&Uc&gKbf)|&ss$C-between| 120m&tout|{&vgrab|-dot{<#7H|<,speedL>|),$~<,|<011H1|{^u0<5|<@$y$0-?i,$y$0)|;<B-ev$-s:|'g$b|<V$Pft|<a&+:\"|'%,<gguide{|,',$n?>|'-<4_13|s{^5'0|'4>&8?fl|nt-variant-numeric:tabular-num|fo'ps|n?dQOag-$xvial-|#co'r?f|'s]|}<xsubtle$X 't|}'t'3^]st-of-type|}.Q,'t|ans<]X(K$Icx,0$6|;tr'x)|'y scale(|&I0'z0.95)"),X=s=>{for(let i=D0.length;i--;)s=s.split(i<13?"DGHKLNOQTWYZ_"[i]:"$?^&<'"[(i-13)/68|0]+K62[(i-13)%68]).join(D0[i]);return s.replace('@PV@',PV).replace(/!/g,'!important')},CSS=X(`?*<udark?6z&o<8ls&o.22<8ui:In$4,&w-ui,-apple-&w,"Segoe UI",sans-serif?7o:Kag-cs-?i-stack,"JetBrains Mono","Cascadia Code",ui-?is$C,SFMono-Regular,?is$C?Br:$,?8<)bf:?%22&%45%$(pg$Sa0c12^c$Se1118$)d$/31722$)e$/71c28'S2151ff5,#0b0d13fa$(b?w4Dsp?waDs:$h8H46?:aDsh$S009Df:#eef1f7Dt?w1?8:'26?Bh:#dae2f0db^#94a0b6b8?mb8c2d4d9Dhv?w2$)t:$w0cDac:$d?6m:?]<>b49b2?8t:#64748bDok:^7Dwn:$@?6r$.^B?7n$Sf121af8Dsl:$d29Drt:&q6;@PV@}@supports(^w-timZ-fun?C<e1)){?*?hls<e.38,.82^V1^V28^V08,1)}^))<ul$3Dbf?IDpg<;bg:$w'59f'6$>135$(sp$.ffD<E$><j?;-$7^z58,138<c$><:$>^lf$Sf172aDt:$><9$>1?Bh$/e293b^#475569?m334155Dhv<F08?Bt<;ac:#2563eb?6m$S284c7<>d4ed8Dok$S59669Dwn:#ea580c?6r:#dc2626?7n^bsl<F12$(rt'=22<~?hpg$.5f2eb^c$.af8f3'53e'6$]^l<E$]<j_-$7<I<c$]<:$]^lf$/^U7Dt:$]<9$]1?Bh:#292524^#57534e?m44403c$)t$.6f4eeDrt:$]22)<v?ppalNwarm&;pg$/10f0d^c$/61412$)d$/^U6$)e:#211d19'S^U6f5,#12100efa$(b<=6?8<=0Df$.2ede4$)h:#e5ddd0db^#a89f91b8?mcbbba8?7n$/71412f8}<wharp&;cr:6px?8r:9W<woft&;c<)dr:18px?+&X{^xfixed!;^M<A$g<A$#$i^s$i?5$i<6$i$v:0!<1$i&>!;'(^.!'h!?+&X>.Y^6!}?*,.Y,.Q$P'i<@?='q}$%?b-top?a,$%?U-val,#$f-c?k?1,#l$Ust-r$U{'q$sb$Pcb>i$Pbtn,?J,?J>i,<h,<i$Ptrk$P$5$Pcmp,<P&*s&*$aY$as&)sk,<X,&4,&6,<m,'#{&apx&A$B&X){$A-shrink:0!}^y2px'/?V?R{?V;?~&S$t!;$8:$i&y$b!;^u4<5$*&b&d?9^p?-ch)$r3$+&=^:le!;'q?t:&M^E,?,^E}'F'25&B^*'F$>05)!?R?a{^t?R .dim{?S'C9?)?R Oi18nN$fL{&F62?R'b?.:la^1{'C$,&A) T$~'bTsvg,.^Fs'c$fL>Tsvg^]^1,.$f-total,.dim'c$jtextL>.&7label),&l&9rZ,'t T&8$c,&8note),<p$kecast,'s^k>$Jrail,T$Jbw$Pcmp$at&)sk)^/^6!'A&e;?M^M6px'A'j·";';-4G$g?3;$e<](-?3,-?3);?S&F32'h<s^y1px<s?#<00 4^o?+?u ^y3px?+?u ?#$p2$l?52$l^u2<20;&s^m;&>!}?q?f]&9rZ&R$jic&[K<[$oused-angle,0deg)$Vrt) 0)$sb^6;$#18G^s$*&>;<%6'h;?V}&l) $Jcb,&l?u $~>$Jcb{^5!$sb>i{^3^I;^s$E;$#K$Ipct,0%);?51$+'M<[)}?qcrit$[&9perc$-$Phd?a<+{&1'w,'k'V^i!&~$Vs&B'w{box-sizZ:$9box^SKcr,$,)!<-$p$*^s5px<--thumb&R&qd;&aW#speed-Q,#$f-Q&228'-<Uin{0%'~'E'z1)}<Usub{0%&I0'E}}'t{$e$km-origin:^A$E - 28$6 0%'y&@?v,<.-^J .2?v,^8&u$e$km&u^2 .14&p}'t'Bin .22s$ols)<t}'t^/'~'u{&3'y?t:^8'[,^2 120m&p'u'Bsub'[<t'u^/&I0'y;&3}<y't,<y$J$5,<y?#{^w?I!?t-dura$::0ms!;&3!}'sNvialL&296'mH1_116$2?4-^u84W's^k&204'mpx!'v'];user-?[?I$r6px'vOdraggZ$[']bZ'4{^3$F!'+?4max(0,1fr) ?/'0$n<3$z8G?M&n7G$9&m^g'4>.hero-label<S1;?50&0;^t'4>$Jacts<S2;&rself:end;$v:0'o{$F-^;:1/-1;$F?c:2;<6$E!;$#fit-&+<1_7G&b&i^i&0;'@5 ?=&>;?d&=ellipsis'o:empty^6$Mact'n4G?M^M?/$smp'e7^f$@6b'J;&1;$0:600 9&- ?=<C$smp?l&R$@38?r'e8$m6$+$;$*&j&~?z;&F9;^n$,/1 ?=^5'/<C;?~?r'j";$#$*^s$*^R?3;&Uem);<#$7?]b8;?V?rO&c<a&U?2;<#$n$d99?r?l$PbtnO&c&I1&/?]52&S$d1f}?J{^s4$+<%5'l}?J>i'P 58%&(!}^0?X,?[{^R?9&j&~<13H7W^0?X?l,?[?l{&.?]47;&k}'k^R8?j'%^,{&b$111W.Q-<f{$9top^g<18$m0;?P$,?@<h,^-&*s)<0$l&V^i}^-{^R7W<i&*<0_7^o?@<i,^--^+&*)&J^j,<i&J^={&Usl)?z&~$Mrail{';7G$g1$l&n1$l$#102<55&,r$3^g;^4'/&s^m$Mwell$p$E<1_'I$8:0;&y$b;')'03px<v&9QOhas-quotaN1L&h$w06'8'12$6<1$72px^))&h#EEF3FA;^e^z64,175,.11);^R<3?;2px&z_$>05<~&h#F2EFE7&/<I,.13)$M'i'9&d.2$M<V$p$E;^4'.base?(;'X&#<00 5px&# ?.{$19G^t;^v.06em;&F52&#?a{^p^t$Mslot$Pcv$p96$2^u20$2?59?9?4-^u20G?V;^3^I$sv{<C$Mft{^q&F64^*T$Jhd ?.$Pft){?,'=62);&E1$Mbw'*$*$v:6$m$,$Mtrk&e;^s6.5<21G^4$r1$+&>;&V&z2?:6'l$Mbw<+ $Jtrk{&y',8$n$@8f$M$5{^s$E&S&]#fff4,$t 78%)$osc,$d)&@2?v,$q^E;<C$M$5?l$P$5Oh?k$[{$q:br$3ness(1.22)$M$5Oactive$[{?52?)$Mth{';85%;$g1G&n1G$#1G&P$@8c'h$Mtl{&F78$r6px^*$Jtl{&F92}&f?c{$v:2$m4px'Usummary{$116$+^t;^v-.02em'Utokens{'@$omo);?-mu)?@$%Y-^a,<k$at){?P<38&,top^g}.spot'aK?2?@<P){&j<11.$n6$+^q^t&0}<RokL{&.^745&S^714;?-ok)}<Rt$3L{&1&/$@57'J}<RlowL,<RexhaustL,<MOcritical^j{?-er)&/#f^B61&S#f^B20}<7{?P7WT<m$aY,.$f-me$4,?F .<n$c){^s?9<%4;&>?@<pactual<Jdanger$X<JwarnZ$X$as)'P 62%&(!}<k{$;5WT$%?A,'>,&5,<l<o){'13$6;&j}$%?A,&5<0$79px&~}$%?A?l{&k&/?y42%,?>)}.?A-Y{^s3$+&V}^~{$;6W'><o<0$78^f?o}^~>.?.?c<05&,$g1Hdashed ?o}#task-subag$-s{?-em);^t}<X<0_7^f?y34$u)}&5{?P$,}&4<0?;9^f?y36%,?>)&S?y13$u?z;^t}&4?l&R?y22$u;$9?-?2}.scope-note{$110$+&F85}<l{?P<37H9W&6<03H8^f$t}&6?l{$9?-b);&k}<q{'(^:le!'g?/^SKdr,14$6!^i!;&Ubg&B!&~,0 28H80?:a,$z$h?:4!}<r&P$=5,8,15,.62&g?%8&%25%)^*<r&P$>3&g?%6$6}<y<r&:$b!}?F{'V}?F #?Ei$j{&j;^R9W?F #<nfill'P&(}'#<0$n13?st'*7^o$Rh{^4'/'X$r?9$A-?0:?0$Rtitle&*'n5?stitle{^t;^p?-f)$Rtab{$8:'I?S^n9&-.2 ?=<C^(s'*6?)^({^3$F'+4_1fr ?/'08?slbl{?S$1?n?~$RY&e$Rs{':^@:0 ?/ 0 0&@4?v^(<+'R97706$Vwn))!^(<*N2L'Rc2626$Ver))!$Rval'9'q;?-ch);?~;?d^C:r$3;?576?stask{^C-self:$A-start;^5'0$*?P1<2_8G&i'8?S^q&d.35;'q}`)+`
/* === Pure Minimal Shadow DOM Polish (Dynamic Accent + Fresh Glacier Default + Clean Mono) === */
:host{
  --ui:"Inter","Noto Sans SC","PingFang SC","Segoe UI Variable","Microsoft YaHei UI",system-ui,-apple-system,sans-serif!important;
  --mo:var(--ag-cs-mono-stack,"Cascadia Code","JetBrains Mono",Consolas,ui-monospace,monospace)!important;
}
:host .card{
  -webkit-font-smoothing:antialiased;
  border-radius:14px!important;
}
:host #context-card[data-ag-pulse-vial-mode="vial"]{
  width:min(452px,calc(100vw - 24px))!important;
  padding:14px 18px 15px 118px!important;
  box-sizing:border-box!important;
}
:host #context-card[data-ag-pulse-vial-mode="bar"]{
  width:min(344px,calc(100vw - 24px))!important;
  padding:14px 16px!important;
  box-sizing:border-box!important;
}
@keyframes pv-liquid-flow{
  0%{background-position:0% 50%}
  50%{background-position:100% 50%}
  100%{background-position:0% 50%}
}
@keyframes pv-wave-front{
  0%{transform:translate3d(0,0,0)}
  100%{transform:translate3d(-50%,0,0)}
}
@keyframes pv-wave-back{
  0%{transform:translate3d(-50%,0,0)}
  100%{transform:translate3d(0,0,0)}
}
@keyframes pv-sheen-sweep{
  0%{transform:translate3d(-130%,0,0) skewX(-22deg);opacity:0}
  18%{opacity:.85}
  54%{transform:translate3d(250%,0,0) skewX(-22deg);opacity:.8}
  62%,100%{transform:translate3d(250%,0,0) skewX(-22deg);opacity:0}
}
/* === 上方上下文多段柔光胶囊条（利落宝石质感 + 悬停聚焦放大） === */
:host .pv-trk{
  height:11px!important;
  padding:1.5px!important;
  gap:3px!important;
  background:var(--t)!important;
  box-shadow:inset 0 1px 2px rgba(15,23,42,.08),inset 0 0 0 .5px rgba(15,23,42,.05)!important;
  border-radius:999px!important;
  overflow:hidden!important;
  transition:box-shadow .22s ease!important;
}
:host([data-pv-light="0"]) .pv-trk{
  box-shadow:inset 0 1px 2.5px rgba(0,0,0,.40),inset 0 0 0 .5px rgba(255,255,255,.07)!important;
}
:host .pv-trk:hover{
  box-shadow:inset 0 1px 2px rgba(15,23,42,.08),0 0 0 1px color-mix(in srgb,var(--ac) 30%,transparent)!important;
}
:host .pv-seg{
  position:relative!important;
  display:block!important;
  height:100%!important;
  overflow:hidden!important;
  border-radius:999px!important;
  background-size:220% 100%!important;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.48),inset 0 -1px 0 rgba(0,0,0,.06)!important;
  transition:width .32s cubic-bezier(.22,1,.36,1),filter .2s ease,opacity .2s ease,transform .22s cubic-bezier(.22,1.4,.36,1),box-shadow .2s ease!important;
  animation:pv-liquid-flow 5.6s ease-in-out infinite!important;
}
:host .pv-seg::after{
  content:""!important;
  position:absolute!important;
  top:0!important;
  bottom:0!important;
  left:0!important;
  width:46%!important;
  min-width:24px!important;
  pointer-events:none!important;
  background:linear-gradient(108deg,transparent 16%,rgba(255,255,255,.46) 50%,transparent 84%)!important;
  will-change:transform,opacity!important;
  animation:pv-sheen-sweep 4.2s ease-in-out infinite!important;
}
:host .pv-seg:nth-child(2)::after{animation-delay:-1.3s!important}
:host .pv-seg:nth-child(3)::after{animation-delay:-2.6s!important}
:host .pv-trk:hover .pv-seg{opacity:.40!important}
:host .pv-trk:hover .pv-seg:hover,
:host .pv-trk:hover .pv-seg[data-hover="1"]{
  opacity:1!important;
  transform:scaleY(1.16)!important;
  filter:brightness(1.10) saturate(1.16)!important;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.62),0 0 10px color-mix(in srgb,var(--ac) 48%,transparent)!important;
}
:host :is(.quota-section .quota-track,.cache-meter){
  height:8px!important;
  box-shadow:inset 0 1px 2px rgba(15,23,42,.08)!important;
  border-radius:999px!important;
  overflow:hidden!important;
}
/* === 下方 5h / 周额度：双列立体真水波液位卡片 === */
:host .pv-qrows{
  display:grid!important;
  grid-template-columns:repeat(2,minmax(0,1fr))!important;
  gap:8px!important;
  margin-top:4px!important;
}
:host .pv-qrow{
  --q-c1:var(--ac,#38bdf8);
  --q-c2:var(--em,#5eead4);
  position:relative!important;
  display:flex!important;
  flex-direction:column!important;
  justify-content:space-between!important;
  gap:6px!important;
  min-height:66px!important;
  padding:8px 10px 9px!important;
  border-radius:12px!important;
  overflow:hidden!important;
  box-sizing:border-box!important;
  background:linear-gradient(180deg,#fafcff 0%,#f2f6fb 100%)!important;
  border:1px solid rgba(15,23,42,.08)!important;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.92),0 1px 3px rgba(15,23,42,.035)!important;
  transition:transform .22s cubic-bezier(.22,1.35,.36,1),border-color .2s ease,box-shadow .22s ease!important;
}
:host .pv-qrow:only-child{
  grid-column:1/-1!important;
}
:host([data-pv-light="0"]) .pv-qrow{
  background:linear-gradient(180deg,rgba(255,255,255,.048) 0%,rgba(255,255,255,.018) 100%)!important;
  border-color:rgba(255,255,255,.085)!important;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 2px 8px rgba(0,0,0,.22)!important;
}
:host .pv-qrow:hover{
  transform:translateY(-1.5px)!important;
  border-color:color-mix(in srgb,var(--q-c1) 48%,transparent)!important;
  box-shadow:0 8px 20px -8px color-mix(in srgb,var(--q-c1) 36%,transparent),inset 0 1px 0 rgba(255,255,255,.9)!important;
}
:host([data-pv-light="0"]) .pv-qrow:hover{
  box-shadow:0 8px 22px -6px color-mix(in srgb,var(--q-c1) 32%,transparent),inset 0 1px 0 rgba(255,255,255,.12)!important;
}
:host .pv-qtop{
  position:relative!important;
  z-index:2!important;
  display:flex!important;
  align-items:center!important;
  justify-content:space-between!important;
  gap:4px!important;
}
:host .pv-qlbl{
  font-size:11px!important;
  font-weight:600!important;
  color:var(--lb)!important;
  line-height:1.2!important;
  white-space:nowrap!important;
  transition:color .18s ease!important;
}
:host .pv-qeta{
  font-family:var(--mo)!important;
  font-size:10px!important;
  font-weight:500!important;
  line-height:1.2!important;
  color:var(--mu)!important;
  padding:1.5px 6px!important;
  border-radius:999px!important;
  background:rgba(255,255,255,.68)!important;
  border:1px solid rgba(15,23,42,.06)!important;
  white-space:nowrap!important;
}
:host([data-pv-light="0"]) .pv-qeta{
  background:rgba(15,23,42,.42)!important;
  border-color:rgba(255,255,255,.08)!important;
}
:host .pv-qval{
  position:relative!important;
  z-index:2!important;
  display:inline-flex!important;
  align-items:center!important;
  gap:6px!important;
  min-width:0!important;
  text-align:left!important;
  font-family:var(--mo)!important;
  font-size:19px!important;
  font-weight:750!important;
  letter-spacing:-.03em!important;
  line-height:1.05!important;
  color:var(--f)!important;
  font-variant-numeric:tabular-nums!important;
  white-space:nowrap!important;
}
:host .pv-qval::before{
  content:""!important;
  width:7px!important;
  height:7px!important;
  border-radius:999px!important;
  background:linear-gradient(135deg,var(--q-c1),var(--q-c2))!important;
  box-shadow:0 0 8px color-mix(in srgb,var(--q-c1) 65%,transparent)!important;
  flex-shrink:0!important;
}
:host .pv-qrow:hover .pv-qlbl{color:var(--f)!important}
/* 全卡片铺底液位容器 + 双层反向真水波（高权重彻底覆盖旧版实心蓝底） */
:host .pv-qbar{
  position:absolute!important;
  inset:0!important;
  height:auto!important;
  border-radius:inherit!important;
  overflow:hidden!important;
  background:transparent!important;
  box-shadow:none!important;
  pointer-events:none!important;
  z-index:1!important;
}
:host(:not([data-pv-qstyle="bar"])) .pv-qrows .pv-qrow .pv-qbar .pv-qs{
  position:absolute!important;
  left:0!important;
  right:0!important;
  bottom:0!important;
  top:auto!important;
  display:block!important;
  width:100%!important;
  height:var(--pv-h,0%)!important;
  border-radius:0!important;
  overflow:visible!important;
  background:transparent!important;
  background-image:linear-gradient(180deg,color-mix(in srgb,var(--q-c2) 26%,transparent) 0%,color-mix(in srgb,var(--q-c1) 36%,transparent) 100%)!important;
  background-size:100% 100%!important;
  box-shadow:none!important;
  transition:height .55s cubic-bezier(.22,1,.36,1),filter .22s ease!important;
  animation:none!important;
}
:host([data-pv-light="0"]:not([data-pv-qstyle="bar"])) .pv-qrows .pv-qrow .pv-qbar .pv-qs{
  background:transparent!important;
  background-image:linear-gradient(180deg,color-mix(in srgb,var(--q-c2) 22%,transparent) 0%,color-mix(in srgb,var(--q-c1) 34%,transparent) 100%)!important;
}
:host(:not([data-pv-qstyle="bar"])) .pv-qrow:hover .pv-qs{
  filter:brightness(1.06) saturate(1.12)!important;
}
:host(:not([data-pv-qstyle="bar"])) .pv-qs::before,
:host(:not([data-pv-qstyle="bar"])) .pv-qs::after{
  content:""!important;
  position:absolute!important;
  left:0!important;
  width:200%!important;
  pointer-events:none!important;
  -webkit-mask-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='12' viewBox='0 0 64 12' preserveAspectRatio='none'%3E%3Cpath d='M0 6 Q16 0 32 6 T64 6 V12 H0 Z' fill='%23000'/%3E%3C/svg%3E")!important;
  mask-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='12' viewBox='0 0 64 12' preserveAspectRatio='none'%3E%3Cpath d='M0 6 Q16 0 32 6 T64 6 V12 H0 Z' fill='%23000'/%3E%3C/svg%3E")!important;
  -webkit-mask-repeat:repeat-x!important;
  mask-repeat:repeat-x!important;
  -webkit-mask-size:72px 100%!important;
  mask-size:72px 100%!important;
  will-change:transform!important;
}
/* 后层慢速反向柔波 */
:host(:not([data-pv-qstyle="bar"])) .pv-qs::before{
  bottom:calc(100% - 1px)!important;
  height:11px!important;
  background:color-mix(in srgb,var(--q-c1) 18%,transparent)!important;
  animation:pv-wave-back 4.8s linear infinite!important;
}
/* 前层无缝主水波（底部 26% 透明度与液柱顶边零色差无缝衔接） */
:host(:not([data-pv-qstyle="bar"])) .pv-qs::after{
  bottom:calc(100% - 1px)!important;
  height:10px!important;
  background:linear-gradient(180deg,color-mix(in srgb,var(--q-c2) 38%,transparent) 0%,color-mix(in srgb,var(--q-c2) 26%,transparent) 100%)!important;
  animation:pv-wave-front 3.2s linear infinite!important;
}
:host([data-pv-light="0"]:not([data-pv-qstyle="bar"])) .pv-qs::after{
  background:linear-gradient(180deg,color-mix(in srgb,var(--q-c2) 34%,transparent) 0%,color-mix(in srgb,var(--q-c2) 22%,transparent) 100%)!important;
}
:host(:not([data-pv-qstyle="bar"])) .pv-qrow:nth-child(2) .pv-qs::before{animation-duration:5.4s!important;animation-delay:-1.4s!important}
:host(:not([data-pv-qstyle="bar"])) .pv-qrow:nth-child(2) .pv-qs::after{animation-duration:3.7s!important;animation-delay:-0.9s!important}
:host(:not([data-pv-qstyle="bar"])) .pv-qrow:hover .pv-qs::before{animation-duration:2.4s!important}
:host(:not([data-pv-qstyle="bar"])) .pv-qrow:hover .pv-qs::after{animation-duration:1.65s!important}
/* === 可切换模式：极简长条（data-pv-qstyle="bar"，零重构即时切换） === */
:host([data-pv-qstyle="bar"]) .pv-trk{
  height:6.5px!important;
  padding:0!important;
  gap:2px!important;
  box-shadow:none!important;
}
:host([data-pv-qstyle="bar"]) .pv-seg{
  animation:none!important;
  box-shadow:none!important;
}
:host([data-pv-qstyle="bar"]) .pv-seg::after{
  display:none!important;
}
:host([data-pv-qstyle="bar"]) .pv-qrows{
  display:flex!important;
  flex-direction:column!important;
  gap:7px!important;
}
:host([data-pv-qstyle="bar"]) .pv-qrow{
  display:grid!important;
  grid-template-columns:46px minmax(0,1fr) auto auto!important;
  align-items:center!important;
  gap:8px!important;
  min-height:0!important;
  padding:1px 0!important;
  border-radius:0!important;
  border:0!important;
  background:transparent!important;
  box-shadow:none!important;
  overflow:visible!important;
}
:host([data-pv-qstyle="bar"]) .pv-qrow:hover{
  transform:none!important;
  box-shadow:none!important;
}
:host([data-pv-qstyle="bar"]) .pv-qtop{
  display:contents!important;
}
:host([data-pv-qstyle="bar"]) .pv-qlbl{
  grid-column:1!important;
  grid-row:1!important;
  font-size:11px!important;
  font-weight:500!important;
}
:host([data-pv-qstyle="bar"]) .pv-qbar{
  grid-column:2!important;
  grid-row:1!important;
  position:relative!important;
  inset:auto!important;
  height:6px!important;
  border-radius:999px!important;
  background:var(--t)!important;
  overflow:hidden!important;
}
:host([data-pv-qstyle="bar"]) .pv-qrows .pv-qrow .pv-qbar .pv-qs{
  position:absolute!important;
  inset:0 auto 0 0!important;
  width:var(--pv-w,0%)!important;
  height:100%!important;
  border-radius:999px!important;
  background:transparent!important;
  background-image:linear-gradient(90deg,var(--q-c1) 0%,var(--q-c2) 100%)!important;
  overflow:hidden!important;
  transition:width .28s cubic-bezier(.22,1,.36,1)!important;
}
:host([data-pv-qstyle="bar"]) .pv-qs::before,
:host([data-pv-qstyle="bar"]) .pv-qs::after{
  display:none!important;
}
:host([data-pv-qstyle="bar"]) .pv-qval{
  grid-column:3!important;
  grid-row:1!important;
  font-size:11px!important;
  font-weight:600!important;
  gap:0!important;
  color:var(--ch)!important;
}
:host([data-pv-qstyle="bar"]) .pv-qval::before{
  display:none!important;
}
:host([data-pv-qstyle="bar"]) .pv-qeta{
  grid-column:4!important;
  grid-row:1!important;
  background:transparent!important;
  border:0!important;
  padding:0!important;
  font-size:10.5px!important;
  color:var(--mu)!important;
}
:host([data-pv-motion="off"]) .pv-seg,
:host([data-pv-motion="off"]) .pv-seg::after,
:host([data-pv-motion="off"]) .pv-qs::before,
:host([data-pv-motion="off"]) .pv-qs::after{
  animation:none!important;
}
:host .pv-qtabs{
  background:var(--ct)!important;
  border:1px solid var(--d)!important;
  padding:2px!important;
  gap:2px!important;
}
:host .pv-qtab{
  padding:2.5px 9px!important;
  font-size:10.5px!important;
  color:var(--mu)!important;
  transition:background .14s ease,color .14s ease,box-shadow .14s ease!important;
}
:host .pv-qtab[aria-pressed="true"]{
  background:var(--sl)!important;
  color:var(--f)!important;
  font-weight:600!important;
  box-shadow:0 1px 2px rgba(15,23,42,.08)!important;
}
:host .bar .chip{
  color:var(--mu)!important;
  font-size:11.5px!important;
  font-weight:450!important;
  padding:0 5px!important;
  border-radius:6px!important;
}
:host .bar .chip strong{
  color:var(--f)!important;
  font-weight:600!important;
}
/* cobalt 档位（默认）：清透冰川浅蓝 × 薄荷水青 */
:host([data-pv-accent="cobalt"]){
  --pg:#111317;--bg:#16191f;--cd:#181b22;--ce:#1d2129;
  --c:#16191ff7;--mn:#16191ffa;
  --b:rgba(255,255,255,.09);--d:rgba(255,255,255,.07);--sp:rgba(255,255,255,.06);
  --s:0 12px 36px -8px rgba(0,0,0,.60),0 0 0 1px rgba(255,255,255,.08);
  --f:#f1f5f9;--ch:#cbd5e1;--lb:#94a3b8;--mu:#8896ab;
  --t:rgba(148,163,184,.16);--ct:rgba(255,255,255,.05);--hv:rgba(56,189,248,.10);--sl:rgba(56,189,248,.16);
  --ac:#38bdf8;--em:#5eead4;--g0:#38bdf8;--dt:#64748b;--rt:rgba(148,163,184,.22);
  --ok:#34d399;--wn:#fbbf24;--er:#f87171;
  --pv-tint:#38bdf8;
}
:host([data-pv-light="1"][data-pv-accent="cobalt"]){
  --pg:#f7fafd;--bg:#ffffff;--cd:#ffffff;--ce:#f8fbfd;
  --c:#ffffff;--mn:#ffffff;
  --b:rgba(15,23,42,.085);--d:rgba(15,23,42,.065);--sp:#ffffff;
  --s:0 2px 8px rgba(15,23,42,.04),0 16px 36px -10px rgba(14,165,233,.11),0 0 0 1px rgba(15,23,42,.055);
  --f:#1e293b;--ch:#334155;--lb:#64748b;--mu:#7b8ba1;
  --t:#edf2f7;--ct:#f4f7fa;--hv:rgba(56,189,248,.08);--sl:#ffffff;
  --ac:#38bdf8;--em:#34d399;--g0:#38bdf8;--dt:#94a3b8;--rt:#e2e8f0;
  --ok:#059669;--wn:#d97706;--er:#ef4444;
  --pv-tint:#38bdf8;
}
:host([data-pv-accent="cobalt"]) .pv-well{
  background:linear-gradient(180deg,#141a24,#11151d)!important;
  border:1px solid rgba(56,189,248,.16)!important;
  border-radius:12px!important;
  box-shadow:none!important;
}
:host([data-pv-light="1"][data-pv-accent="cobalt"]) .pv-well{
  background:linear-gradient(180deg,#f5fbff,#eff8fd)!important;
  border:1px solid rgba(56,189,248,.18)!important;
}
:host([data-pv-accent="cobalt"]) .pv-btn{
  background:rgba(56,189,248,.10)!important;
  border:1px solid rgba(56,189,248,.24)!important;
  color:#7dd3fc!important;
  box-shadow:none!important;
}
:host([data-pv-light="1"][data-pv-accent="cobalt"]) .pv-btn{
  background:#f0f9ff!important;
  border:1px solid rgba(56,189,248,.28)!important;
  color:#0369a1!important;
}
:host([data-pv-accent="cobalt"]) .pv-btn::before{
  background:#38bdf8!important;
  box-shadow:0 0 6px rgba(56,189,248,.45)!important;
}
:host([data-pv-accent="cobalt"]) .pv-seg{
  background-image:linear-gradient(90deg,#38bdf8 0%,#60a5fa 50%,#38bdf8 100%)!important;
  background-size:220% 100%!important;
  border-radius:999px!important;
}
:host([data-pv-accent="cobalt"]) .pv-seg:nth-child(2){
  background-image:linear-gradient(90deg,#2dd4bf 0%,#5eead4 50%,#2dd4bf 100%)!important;
  background-size:220% 100%!important;
}
:host([data-pv-accent="cobalt"]) .pv-seg:nth-child(3){
  background-image:linear-gradient(90deg,#93c5fd 0%,#bfdbfe 50%,#93c5fd 100%)!important;
  background-size:220% 100%!important;
}
:host([data-pv-accent="cobalt"]) .pv-qrow{--q-c1:#38bdf8;--q-c2:#2dd4bf}
:host([data-pv-accent="cobalt"]) .quota-track .track-actual:not([style*="danger"]):not([style*="warning"]){
  background-image:linear-gradient(90deg,#38bdf8 0%,#2dd4bf 100%)!important;
  border-radius:999px!important;
}
:host([data-pv-accent="cobalt"]) #context-ring{
  background:conic-gradient(#38bdf8 var(--used-angle,0deg),var(--rt) 0)!important;
}
/* mono 档位：纯粹极简黑白灰单色（水波卡片同步液态银灰） */
:host([data-pv-accent="mono"]){
  --pg:#111113;--bg:#161619;--cd:#18181b;--ce:#1c1c20;
  --c:#161619f7;--mn:#161619fa;
  --b:rgba(255,255,255,.09);--d:rgba(255,255,255,.07);
  --f:#f4f4f5;--ch:#d4d4d8;--lb:#a1a1aa;--mu:#8e8e98;
  --t:rgba(255,255,255,.09);--ct:rgba(255,255,255,.05);--hv:rgba(255,255,255,.08);--sl:rgba(255,255,255,.12);
  --ac:#d4d4d8;--em:#a1a1aa;--g0:#d4d4d8;--rt:rgba(255,255,255,.16);
  --pv-tint:#d4d4d8;
}
:host([data-pv-light="1"][data-pv-accent="mono"]){
  --pg:#f5f5f7;--bg:#ffffff;--cd:#ffffff;--ce:#fafafa;
  --c:#ffffff;--mn:#ffffff;
  --b:rgba(17,17,19,.09);--d:rgba(17,17,19,.07);
  --f:#171719;--ch:#27272a;--lb:#52525b;--mu:#71717a;
  --t:#ececef;--ct:#f4f4f5;--hv:rgba(17,17,19,.05);--sl:#ffffff;
  --ac:#52525b;--em:#71717a;--g0:#52525b;--rt:rgba(17,17,19,.13);
  --pv-tint:#52525b;
}
:host([data-pv-light="1"][data-pv-accent="mono"]) .pv-well{
  background:#f6f6f8!important;
  border:1px solid rgba(17,17,19,.065)!important;
  box-shadow:none!important;
}
:host([data-pv-accent="mono"]) .pv-seg{
  background-image:linear-gradient(90deg,#52525b 0%,#71717a 50%,#52525b 100%)!important;
  background-size:220% 100%!important;
}
:host([data-pv-accent="mono"]) .pv-seg:nth-child(2){
  background-image:linear-gradient(90deg,#71717a 0%,#a1a1aa 50%,#71717a 100%)!important;
}
:host([data-pv-accent="mono"]) .pv-seg:nth-child(3){
  background-image:linear-gradient(90deg,#a1a1aa 0%,#d4d4d8 50%,#a1a1aa 100%)!important;
}
:host([data-pv-accent="mono"]) .pv-qrow{--q-c1:#71717a;--q-c2:#a1a1aa}
:host([data-pv-light="1"][data-pv-accent="mono"]) .pv-qrow{--q-c1:#52525b;--q-c2:#71717a}
:host([data-pv-accent="mono"]) .quota-track .track-actual:not([style*="danger"]):not([style*="warning"]){
  background:var(--ac)!important;
  border-radius:999px!important;
}
:host([data-pv-accent="mono"]) #context-ring{
  background:conic-gradient(var(--ac) var(--used-angle,0deg),var(--rt) 0)!important;
}
/* 鸢尾紫 iris / 琥珀金 amber 同步清透色阶 */
:host([data-pv-accent="iris"]){--ac:#8b5cf6;--em:#c084fc;--g0:#7c3aed;--pv-tint:#8b5cf6}
:host([data-pv-accent="iris"]) .pv-seg{background-image:linear-gradient(90deg,#7c3aed 0%,#8b5cf6 50%,#7c3aed 100%)!important;background-size:220% 100%!important}
:host([data-pv-accent="iris"]) .pv-seg:nth-child(2){background-image:linear-gradient(90deg,#a78bfa 0%,#c4b5fd 50%,#a78bfa 100%)!important}
:host([data-pv-accent="iris"]) .pv-seg:nth-child(3){background-image:linear-gradient(90deg,#c084fc 0%,#ddd6fe 50%,#c084fc 100%)!important}
:host([data-pv-accent="iris"]) .pv-qrow{--q-c1:#8b5cf6;--q-c2:#c4b5fd}
:host([data-pv-accent="amber"]){--ac:#f59e0b;--em:#fbbf24;--g0:#d97706;--pv-tint:#f59e0b}
:host([data-pv-accent="amber"]) .pv-seg{background-image:linear-gradient(90deg,#d97706 0%,#f59e0b 50%,#d97706 100%)!important;background-size:220% 100%!important}
:host([data-pv-accent="amber"]) .pv-seg:nth-child(2){background-image:linear-gradient(90deg,#f59e0b 0%,#fbbf24 50%,#f59e0b 100%)!important}
:host([data-pv-accent="amber"]) .pv-seg:nth-child(3){background-image:linear-gradient(90deg,#fcd34d 0%,#fde68a 50%,#fcd34d 100%)!important}
:host([data-pv-accent="amber"]) .pv-qrow{--q-c1:#f59e0b;--q-c2:#fcd34d}
/* 额度偏紧 / 预警态柔和珊瑚与暖琥珀水波（彻底消除蓝底穿帮） */
:host([data-pv-accent]) .pv-qrow[data-warn="1"],
:host .pv-qrow[data-warn="1"]{
  --q-c1:#f59e0b;
  --q-c2:#fbbf24;
}
:host([data-pv-accent]) .pv-qrow[data-warn="2"],
:host .pv-qrow[data-warn="2"]{
  --q-c1:#f43f5e;
  --q-c2:#fb7185;
}
`,UD_CSS=X(`.p?1&R^Pal&[62% 200Hat ?3 0%,<z7$u,$t),$y&M^[p?1-^a&R$t<48H2?;0!}.live'a$ysuccess)}.a?Cs^,,.year-?X{^h^S8?j.tabs^,^>^%^=:af$4{^uG^R$l<#8H<z55$u}.totals{$;$,!;$9&n0<44$m4$2?M&n14?j^9'd4$2^h^S?n&P&]18?e?x$x$keg^F) 3%<b<b<(0d}^9+^9{$9^J^d$y$8^[value'f);$120G^v-.03em}.$5{^h&S$y$c)^S<32?)}.$5^,&J^=&R$y^%)!<(14}.year-menu,.tip{&:?%16&%40%);^h!<(12,$h$740H$y&x^[heat-?0,.chart-?0'd2$2^R?n'7&P?x$xQ) 58$u}.^%{?P4<210H12$2'7^R9W.table td$B^]^1)'f)}#?U-intro-done,.^%^,{&a?j`),L0=Z('实体试管,實體試管,Vial,試験管,시험관,Tubo,Fiole,Gefäß,Tüp|极简长条,極簡長條,Bar,スリムバー,슬림바,Barra,Barre,Leiste,Çubuk|系统与规则,系統與規則,System & Rules,システム規約,시스템·규칙,Sist. y reglas,Syst. & règles,Syst. & Regeln,Sistem ve Kurallar|对话消息,對話訊息,Messages,会話履歴,대화 기록,Mensajes,,Nachrichten,Mesajlar|工具输出,工具輸出,Tool Output,ツール出力,도구 출력,Salida,Outils,Ausgabe,Araç Çıktısı|配额,配額,Quota,枠,할당량,Cuota,Quota,Kontingent,Kota|模型配额,模型配額,Model Quota,モデル枠,모델 할당,Cuota,Quota,Kontingent,Model Kotası|即将刷新,即將刷新,Resetting soon,更新中,곧 갱신,Pronto,Bientôt,Bald,Yakında|已填入,,Inserted,入力済,입력됨,Insertado,Inséré,Eingefügt,Eklendi|已复制,已複製,Copied,コピー済,복사됨,Copiado,Copié,Kopiert,Kopyalandı|填入 ~,,Insert ~,~ を入力,~ 입력,Insertar ~,Insérer ~,~ einfügen,~ ekle|额度偏低,額度偏低,Low Quota,残枠少,할당 부족,Cuota baja,Quota bas,Knapp,Düşük Kota|余量偏紧,餘量偏緊,Running Low,残り少なめ,잔여 적음,Casi agotada,Presque épuisé,Wird knapp,Azalıyor|充裕,,Healthy,余裕あり,여유,Óptima,Optimal,Reichlich,Yeterli|待命,,Idle,待機中,대기 중,Inactivo,Inactif,Bereit,Boşta|周额度,週額度,Weekly,週間枠,주간,Semanal,Hebdo,Woche,Haftalık|5h窗口,5h視窗,5h Win,5h枠,5h 창,5h,,,5s|主会话,主會話,Main,メイン,메인,Principal,,Haupt,Ana|^子代理,,^Sub,^サブ,^서브,^Sub,^Sous,^Sub,^Alt'.replace(/~/g,CP).replace(/\^/g,'Swarm/')).map(r=>{let p='';return r.split(',').map(c=>(p=c||p))}),gL=(r,w)=>((!r||r==='auto')&&(r=(w||G).navigator?.language||''),/^zh[-_](tw|hant|hk|mo)/i.test(r)?1:/^zh|^yue/i.test(r)?0:{ja:3,ko:4,es:5,fr:6,de:7,tr:8}[r.slice(0,2).toLowerCase()]??2),P0={m:'475569|94a3b8|cbd5e1',M:'334155|475569|64748b',i:'5b21b6|8b5cf6|c084fc',I:'5b21b6|7c3aed|a855f7',a:'92400e|f59e0b|fcd34d',A:'92400e|d97706|ea580c',d:'1b49b2|3186ff|5cc6fc',D:'1d4ed8|2563eb|0284c7',c:'c75714|f59e0b|ffdb47',C:'7c3aed|ea580c|f59e0b'},p3=k=>Z(P0[k]).map(x=>'#'+x),M=Math,x0=M.max,n0=M.min,r0=M.round,a0=M.abs,fn=Number.isFinite,M5=512e3,pF=parseFloat,f0=(n,k=1)=>n.toFixed(k),HV=Z('g0|ac|em|sl|pv-tint|pv-pct').map(x=>'--'+x),F=Date.now,dp=Date.parse,P9=Promise,cp=(v,a,b)=>x0(a,n0(b,v)),S=f=>{try{return f()}catch{}},ok=(n,l=0)=>fn(n)&&n>=l,oN=v=>ok(v)?v:N,f1=x=>f0(x).replace(/\.0$/,''),kS=n=>!ok(n)?EM:n>=1e6?f1(n/1e6)+'M':n>=1e3?f1(n/1e3)+'k':''+r0(n),fS=s=>ok(s)?`${f0(s,s<10?2:1)}s`:EM,fR=r=>ok(r,1e-6)?`${f0(r)} tok/s`:EM,cM=m=>C2.test(m||'')?CL2:GM,cR=(u,x,p)=>{let t=cp(+u||0,0,1),s,r,m,w,l;return t?(s=n0(t*.34,cp(14e3/(x>0?x:M5),.02,.12)),r=x0(0,t-s),m=+p?.modelSeconds||0,w=+p?.toolSeconds||0,l=r*(m+w>.05?cp(w/(m+w),.16,.42):.24),[s,x0(0,r-l),l]):[0,0,0]},A0='Attribute',sa=(e,m)=>{if(e)for(let k in m){let v=''+m[k];ga(e,k)!==v&&e['set'+A0](k,v)}},ra=(e,...k)=>e&&k.map(x=>e['remove'+A0](x)),ga=(e,k)=>e?.['get'+A0]?.(k),P2='Property',PX='--pv-cx',gp=(e,k)=>e?.[ST]?.['get'+P2+'Value']?.(k)||'',sp=(e,k,v)=>e&&gp(e,k)!==v&&e[ST]['set'+P2](k,v),rp=(e,...k)=>e&&k.map(x=>e[ST]['remove'+P2](x)),tx=(e,v)=>v===void 0?e?.[TC]:e&&e[TC]!==v&&(e[TC]=v),QS='querySelector',qs=(e,s)=>e?.[QS]?.(s),qa=(e,s)=>e?.[QS+'All']?.(s)||[],cl=(e,s)=>e?.closest?.(s),gR=e=>e?.getBoundingClientRect?.(),gi=(e,i)=>e?.getElementById?e.getElementById(i):qs(e,'#'+i),ap=(p,c)=>p.appendChild(c),ib=(p,c,r)=>p.insertBefore(c,r),clr=e=>{while(e?.[FC])e[FC].remove()},stp=e=>(e.preventDefault(),e.stopPropagation()),sh=n=>n?.shadowRoot,ic=n=>n?.isConnected!==!1,uS=r=>{let d=gi(r,'usage-dashboard');return sh(d?.firstElementChild||d?.[FC])},rm=l=>l.forEach(e=>e.remove()),C0=r=>r&&(uS(r)&&rm(qa(uS(r),S1)),rm(qa(r,`${S1},[${IA}="1"],.pv-btn,.pv-acts,.pv-cmp,.pv-rail,.pv-bw,.pv-cb,.pv-qt`))),qI=(g,f)=>{let w=g?.windows,n=g?.name||g?.id,s=`${g?.id||''} ${n||''} ${w?.[W5]?.id||''} ${w?.[WW]?.id||''}`;return/argon|wtu/i.test(s)?['argon','Argon','Gemini (Argon)']:C3.test(s)?[CL2,'Claude','Claude / GPT']:/gemini|google/i.test(s)?[GM,'Gemini','Gemini']:['other',(n||f[0]).slice(0,10),n||f[1]]},qRm=b=>{let v=+(b?.[RM0]??b?.[RM0+'Fraction']);return!b||b.available===!1||b.disabled?N:b.expired?1:ok(v)&&v<=1?v:N},qWn=g=>{let w=g?.windows;return[[W5,w?.[W5]||g?.fiveHour],[WW,w?.[WW]||g?.[WW]]].filter(([,b])=>qRm(b)!==N)},qPk=(g,m,s)=>{let k=/argon/i.test(m)?'argon':C3.test(m)?CL2:GM;return G.__agCsUsageCore?.chooseQuotaGroup?.(g,m,s)||g.find(x=>s&&(x.id===s||x.name===s))||g.find(x=>qI(x)[0]===k)||g.find(x=>qI(x)[0]===GM)||g[0]||N},qEt=(m,r)=>{if(!(m>0)||!fn(m))return r;let s=x0(1,r0(m/1e3)),d=s/86400|0,h=(s%86400)/3600|0,n=(s%3600)/60|0;return d?`${d}d${h}h`:h?`${h}h${n}m`:`${x0(1,n)}m`},qFc=b=>{let r=qRm(b);return r===N?N:{[RM0]:r,[RI0]:x0(0,(dp(b?.resetAt)||0)-F())}},RP='renderer-proxy',LE='local-estimate',ML=MK+'Last',CC='connection',TT='transport',i0=N,M1=(o={})=>{let W=o.win||G,aM=o.allowMultiple;if(!aM){if(i0)return i0.sync(),i0;[W,G].map(x=>S(()=>x?.[BK]?.destroy?.()))}let Q=o.doc||W.document,aP=o.autoPoll===!1,cT=clearTimeout,sT=setTimeout,de=()=>Q?.documentElement,ms=x0(250,+o.pollIntervalMs||2e3),iM=x0(ms,3e3),AF='AnimationFrame',rAF=W['request'+AF]?.bind(W),H=(t,a,k)=>{let e=Q.createElement(t),p,v,c;if(a)for(p in a)(v=a[p])!=N&&(p==='_'?e[TC]=''+v:p==='c'?e.className=''+v:p===HD?e[HD]=!!v:e['set'+A0](p,''+v));if(k)for(c of k)c&&ap(e,c);return e},V=(c,k,a)=>H(DV,{c:PV0+c,...a},k),HS=(c,_,k)=>H(SP,{c:PV0+c,_},k),HB=(a,k)=>H('button',{type:'button',...a},k),sG=()=>o.storage||W.localStorage,gD=k=>ga(de(),k),dH=()=>!!(Q?.hidden||wb||gD(WB)==='1'),PI=(c,k,a)=>({c:PV0+c,[P+k]:1,[IA]:1,...a}),HP=(t,k,a)=>H(t,{[P+k]:1,...a}),v0=S(()=>sG()?.getItem(SK)),gE=(k,s,d,v=gD(k))=>Z(s).includes(v)?v:d,T=i=>L0[i][gL(gD(LG),W)],L1=v=>T(v?0:1),gM=()=>S(()=>W.__agPrismReducedMotion?.()??(gD(IR)!=='1'&&W.matchMedia?.('(prefers-reduced-motion:reduce)')?.matches))?'off':gE(MO,'off|subtle|standard','ultra'),g1=()=>gE(PL,'warm|codex','obsidian'),gP=()=>!z.d&&g1()==='warm'?'alabaster':gE(LP,'alabaster','crystal'),g2=()=>gE(AT,'cobalt|iris|amber|mono','follow'),g4=()=>gE(TF,'60|120|native','180'),gQ=()=>gE(QB,'bar','wave'),tZ=()=>gD(TL)==='off',nz=()=>dd||tZ(),vO=()=>!!U?.isSettled?.(),vS=()=>S(()=>U?.step(.016)),vI=x=>S(()=>U?.impulse(x)),J=/^(bar|vial)$/.test(v0)?v0:o.defaultMode===B0?B0:V0,dd=!1,wb=!1,dg=!1,px=0,pd,rf=0,t0=0,tm=N,cT0=N,cM0=0,aT=0,pT=0,E,pf,R,C,Y,bt,cB,pE,rE,sl,bw,tL,tR,qE,qT,qP,qB,qR,qK,sg=[],ob,tO,o1=[],o2=[],U,sQ='',lP,lS='',qS=0,z={d:!0,p:'crystal',c:GM,cr:!1,sr:!1,f:0,u:N,mx:M5,m:'',t:N,l:N,tf:N,at:N,rt:[0,0,0],hs:-1,gs:[],tu:N,g:''},PR='ag-prism-',PID=PR+'pulse-bar',CV=TI('conversation-view'),BS=`[${D}${PID}],[${D}${PR}fallback="1"]`,EX=`[${P}bar="${T1}"]`,BA=`#${PID},${BS},#${HID},${EX}`,ED=`[${D}lexical-editor="${T1}"],[contenteditable="${T1}"],textarea`,cV=n=>cl(n,CV)||cl(n,C1),bSc=()=>cV(E)||Q,cOp=(h,c)=>!!(c&&!c[HD]&&ga(h,LY)!==BK0&&(ga(c,'popover')==N||S(()=>c.matches?.(':popover-open'))!==!1)),O=()=>cOp(E,C),cN=()=>!nz()&&J===V0&&U&&O()&&!dH(),B=i=>gi(R,i),dS=()=>IDS.map(k=>tx(B(k))||'').join('|'),on=(e,v,f,c,a=o1)=>{let q='EventListener';e?.['add'+q]&&(e['add'+q](v,f,c),a.push(()=>e['remove'+q](v,f,c)))},on2=(e,v,f,c)=>on(e,v,f,c,o2),cln=a=>{while(a.length)S(a.pop())},xR=()=>(rf&&W['cancel'+AF]?.(rf),rf=t0=0),xP=()=>(tm!==N&&(cT(tm),tm=N),cM0=0),xC=()=>cT0!==N&&(cT(cT0),cT0=N),sU=()=>{let u=uS(R);u&&!qs(u,S1)&&ap(u,H(ST,{[SA]:1,_:UD_CSS}))},y0=()=>(E&&(sa(E,{[AH]:J,[AM]:gM(),[AL]:z.d?0:1,[AP]:gP(),[AR]:z.cr?1:0,[AK]:g1(),[AA]:g2(),[AO]:gE(CN,'sharp|soft','balanced'),[AQ]:gQ()}),z.wn?sa(E,{[AW]:1}):ra(E,AW),ga(E,LY)===BK0||E.classList?.contains?.('icons-only')?rp(E,FS):sp(E,FS,'0')),sU()),k0=n=>{rf=0;if(!cN())return t0=0;let fi=({60:15.2,120:7.5,native:0})[g4()]??4.8,d;z.sr&&!dg&&z.hs<0&&F()-pT>650&&(fn((d=U?.[DS0]?.())?.waveEnergy)?!d.fallingCount&&d.waveEnergy<.35:fi<15&&F()-aT>1500)&&(fi=x0(fi,33));if(t0>0&&fi>0&&n-t0<fi)return rAF&&!vO()?rf=rAF(k0):t0=0;d=t0>0?cp((n-t0)/1e3,.004,.05):.016;t0=n;S(()=>U.step(d));rAF&&!vO()?rf=rAF(k0):t0=0},I=w=>cN()?(w&&U.wake?.(),!rf&&rAF&&(w||!vO())&&(rf=rAF(k0))):xR(),s0=()=>{xP();if(nz()||aP||dH())return;let p=px||W.agPulseHost?.__prismFallback;cM0=O()?(p?x0(ms,2500):ms):p?(z.sr?x0(ms,3e3):6e3):iM;tm=sT(async()=>{tm=N;nz()||dH()||await sy(1);s0()},cM0);tm?.unref?.()},d0=()=>(xR(),U&&(S(()=>U.dispose()),U=N),clr(sl)),VC=D+VL+'canvas',m0=()=>{if(dd||J!==V0||!sl)return d0();if(U&&qs(sl,`canvas[${VC}="${T1}"]`))return I(0);d0();let c=H('canvas',{c:PV0+'cv',[VC]:T1,width:96,height:220}),r=o.vialCore||W.__agVialCore,v=f=>({isDark:z.d,streaming:z.sr,fill:cp(z.f||f,.06,.95)});ap(sl,c);U=r?.mountPhysicalWaterVial?.(c,{...v(.08),reduceMotion:gM()==='off',onWake:()=>I(0),getState:()=>({...v(.06),lightPreset:z.p,accentTone:g2(),palette:g1(),camp:z.c,critical:z.cr,[MT0]:z.mx,hoveredSlice:z.hs,ratios:z.rt})})||N;I(0)},cx0=()=>C&&rp(C,PX),cX=()=>O()?S(()=>{let w=+W.innerWidth;if(w>0){let tw=n0(J===V0?452:344,w-24),s=C[ST],pv=gp(C,PX),cu=pF(pv)||0,cr=gR(cl(E,'.surface-composer-card,'+TI('agent-input-box'))),mR=cr?.right>0?n0(w-12,cr.right):w-12,lx=pF(s.left),rx,rc,dx;fn(lx)||(fn(rx=pF(s.right))?lx=w-rx-tw:(rc=gR(C))?.width>0&&(rc.left||rc.top)&&(tw=rc.width,lx=rc.left-cu));fn(lx)&&(dx=r0(cp(lx,12,x0(12,mR-tw))-lx),dx?a0(dx-cu)>1&&sp(C,PX,dx+'px'):pv&&cx0())}}):cx0(),fC=()=>{let e=qs(bSc(),ED)||qs(Q,ED),k=!1;e&&S(()=>{e.focus?.();/TEXT|INP/.test(e.tagName)?(e.value=CP,e.dispatchEvent?.(new(W.Event||Event)('input',{bubbles:!0})),k=!0):Q.execCommand?.('insertText',!1,CP)?k=!0:(e[TC]=CP,k=!0)});S(()=>W.navigator?.clipboard?.writeText?.(CP));cB&&(xC(),tx(cB,'✓ '+T(k?8:9)),cT0=sT(()=>{cT0=N;cB&&!dd&&tx(cB,CP)},1400),cT0?.unref?.())},rQ=()=>{if(!qE||!R)return;let[a,b]=FW.map(k=>B(k+'-balance')),eD=a&&tx(a)===EM&&(!b||tx(b)===EM),ex=!eD&&(FW.some(k=>B(k+'-'+QT+'section'))||qs(R,`.${QT}details,.${QT}bar-head,[${D}${QT}section="1"]`)||B(QT+'siblings')),gs=z.gs?.length?z.gs.filter(g=>qWn(g).length):[],tu=z.tu,sN=+(tu?.subagents||0),fb=[T(5),T(6)];if(ex||(!gs.length&&sN<=0))return qE[HD]=!0;qE[HD]=!1;let ag=qPk(gs,z.m,sQ);clr(qB);clr(qR);if(ag){qT[HD]=qP[HD]=!1;tx(qT,qI(ag,fb)[2]);let fs=qWn(ag).map(([w,x])=>[w,qFc(x)]).filter(([,f])=>f),m=n0(2,...fs.map(([,f])=>f[RM0])),i=m>1?3:m<=.15?0:m<=.35?1:2;sa(qP,{[D+'pace']:TL0[i]});tx(qP,T(11+i));if(!(qB[HD]=gs.length<=1))for(let g of gs){let d=g.id||g.name||'',u=HB({c:PV0+'qtab',[P+'qgroup']:d,[A2]:g===ag,_:qI(g,fb)[1]});on(u,CL,e=>(stp(e),sQ=d,rQ()));ap(qB,u)}for(let[w,f]of fs){let r=f[RM0],p=cp(r*100,0,100),q=H('i',{c:PV0+'qs',[P+'quota-fill']:w});q[ST].setProperty('--pv-h',p<=0?'0%':`${f0(cp(p,16,84))}%`);q[ST].setProperty('--pv-w',`${f0(p)}%`);q[ST].width=`${f0(p)}%`;let eta=f[RI0]>0?qEt(f[RI0],T(7)):'';ap(qR,V('qrow',[V('qbar',[q]),V('qtop',[HS('qlbl',T(w===WW?15:16)),eta?HS('qeta',eta):N]),HS('qval',`${r0(p)}%`)],{[D+'window']:w,[DW]:r<=.15?2:r<=.35?1:0}))}}else qT[HD]=qP[HD]=qB[HD]=!0;if(!(qK[HD]=sN<=0)){let t=x=>x?.totalTokens??0,o=t(tu?.own),d=tu?.delegated?t(tu.delegated):x0(0,t(tu?.total)-o);tx(qK,o+d>0?`${T(17)} ${kS(o)} · ${T(18)}(${sN}) ${kS(d)}`:`${T(18)} · ${sN}`)}},u0=()=>{let{hs:h,mx:m,l,t,f,rt,u,tf}=z,p=r0(cp(f,0,9.99)*100),r=rt[h]||0;m||=M5;tx(tL,h>=0&&h<=2?`${T(2+h)} · ~${kS(r0(r*m))} (${f0(r*100)}%)`:`TTFT ${fS(tf)} · TPS ${fR(l??t)}`);tx(tR,`${u!==N?kS(u):`${p}%`} / ${kS(m)}`)},pt=()=>{if(dd||!E||!R||!C)return;let d=z.d=S(()=>{let a=ga(E,D+'pulse-theme')||gD(K+'theme')||gp(E,'--pulse-scheme').trim();return a==='light'?!1:a==='dark'?!0:!LRE.test((ga(Q?.body,CL0)||'')+' '+(ga(de(),CL0)||''))})??!0;qs(C,'.'+QT+'details')?sa(C,{[HQ0]:1}):ra(C,HQ0);z.p=gP();let p=g1(),a=g2(),{f,cr}=z,pc=r0(cp(f,0,9.99)*100),w=cr?1:0,vb=J===V0;y0();let k=a==='mono'?'m':a==='iris'?'i':a==='amber'||(p==='warm'&&a==='follow')?'a':'d',K1=p3(d?k:k.toUpperCase()),cs=cr?p3(d?'c':'C'):K1;[K1[0],K1[1],K1[2],K1[1]+(d?'29':'1f'),cs[1],`${f0(cp(f*100,0,100))}%`].map((v,i)=>sp(E,HV[i],v));sa(C,{[AC]:J,[P+'card-width']:vb?452:344});if(!O())return xR(),cx0();bt&&(tx(bt,L1(vb)),sa(bt,{[D+'mode']:J,[A2]:vb}));cB&&(cB[HD]=f<.8,sa(cB,{title:T(10)}));tx(pE,`${pc}%`);sa(pE,{[DW]:w});tx(rE,fR(z.l??z.t));bw&&(bw[HD]=!1,sa(bw,{[DW]:w,[D+'camp']:z.c}));sg.map((s,i)=>{let r=z.rt[i]||0;s[ST].width=`${f0(r*100,2)}%`;sp(s,'--sc',cs[i]);sa(s,{[D+'active']:r>.002?1:0,[D+'hover']:z.hs===i?1:0})});u0();rQ();m0();O()&&U&&!rf&&!vO()&&vS();I(0);cX()},ig=pl=>{let wp=px,tr;pl&&(lP=pl,tr=pl[TT]||pl[CC],tr===RP?px=1:tr==='live'&&!pl[TT]&&(px=0));let x=pl||lP,s=x?.speed||N,c=s?.context||N,sc=bSc(),MT=TI('model-selector-trigger'),re=/(\d+(?:\.\d+)?)\s*%/,pm=(tx(B(CX+'percent'))||'').match(re)||(B(CX+'fill')?.[ST]?.width||'').match(re),okS=v=>v&&v!==EM?v:'',mb=qs(sc,MT)||qs(Q,MT),nm=i=>{let m=(tx(B(i))||'').match(/(\d+(?:\.\d+)?)/);return m?+m[1]:N},pk=(a,b)=>pl?(a??b):(b??a),dP=pm?+pm[1]/100:N,e0=oN(c?.usedFraction),uf=pk(e0,dP)??z.f,ml=okS(c?.model)||s?.model||okS(tx(B(CX+'model'))?.trim())||ga(mb,A1+'label')||tx(mb)?.trim()||z.m||'',mx=c?.[MT0]>0?c[MT0]:M5,u0=oN(c?.usedTokens),u=pl&&u0!==N?u0:(pl?e0:dP)!==N?r0(uf*mx):u0,pN=(v,i)=>pk(oN(v),nm(i)),t=pN(s?.tps,'tps'),l=pN(s?.latestTps,'latest-rate')??t,tf=pN(s?.ttftSeconds,'ttft'),gs=x?.groups??z.gs,tu=s?.[TU]||z.tu||N,at=c?.sampledAt||s?.savedAt||N,g0=`${at||''}|${u??''}|${s?.rounds??''}|${f0(uf,4)}|${t??''}`,cg=!!(z.g&&z.g!==g0),wC=z.cr,wS=z.sr;z.g=g0;cg&&(aT=F());let ts=at?+at||dp(at):NaN,rc=fn(ts)&&a0(F()-ts)<=12e3,sp0=Z('stop|cancel|input-cancel').some(k=>qs(sc,TI(k+'-button')));Object.assign(z,{f:uf,u,mx,m:ml,c:cM(ml),cr:uf>=.85,wn:z.wn?uf>.78:uf>=.8,t,l,tf,at,gs,tu,sr:!!((l>0&&(rc||cg))||sp0),rt:cR(uf,mx,s)});pt();(wp!==px||wS!==z.sr)&&tm!==N&&s0();U&&(z.sr&&cg?(vI(.22),I(0)):!wC&&z.cr?(vI(.85),I(0)):cg&&I(1))},oH=n=>sh(n)&&ic(n)&&ga(n,D+PR+HD)!=='1'&&ga(n,LY)!==BK0&&n[ST]?.display!=='none',aB=(i,s)=>{let a=[...qa(Q,`#${i},${s}`)],g=gi(Q,i);return g&&!a.includes(g)?[g,...a]:a},rB=t=>{let h=t&&(t.matches?.(BA)?t:cl(t,BA)),v;return oH(h)?h:(v=cV(t))?[...aB(PID,BS),...aB(HID,EX)].find(n=>oH(n)&&v.contains?.(n))||N:N},fH=()=>{let p=W.location?.pathname;if(qs(Q,'.agy-home,'+TI('home-greeting'))||(p&&!/\/c\/[\da-f-]{8,}/i.test(p)&&!qs(Q,CV+','+C1)))return N;let b=aB(PID,BS),e=aB(HID,EX),a=[...b,...e],k=n=>oH(n)&&a.includes(n);return a.find(n=>oH(n)&&cOp(n,gi(sh(n),CX+'card')))||(k(pf)?pf:0)||rB(Q.activeElement)||(k(E)?E:0)||b.find(oH)||e.find(n=>oH(n)&&ga(n,D+'scope')==='main')||e.find(oH)||e.find(sh)||N},dt=()=>(d0(),xC(),ob?.disconnect(),tO?.disconnect(),ob=tO=N,cln(o1),C0(R),ra(Y,DT),ra(C,AC,P+'card-width',HQ0),cx0(),ra(E,...HA,AW),rp(E,...HV,FS),E=R=C=Y=bt=cB=pE=rE=sl=bw=tL=tR=qE=qT=qP=qB=qR=qK=N,dg=!1,sg=[],z.hs=-1,lP=N,z.g=''),at=tg=>{if(dd||!Q)return!1;let f=oH(tg)?tg:fH(),r=sh(f);if(!r)return E&&dt(),!1;if(f===E&&R===r&&ic(C))return sU(),!0;dt();let c=gi(r,CX+'card'),AH1={[A1+HD]:T1},ins=(n,x,a)=>x?.parentNode===c?ib(c,n,a?x.nextSibling:x):ap(c,n);if(!c)return!1;C0(r);E=f;R=r;C=c;Y=qs(c,'.heading');ap(r,H(ST,{[SA]:1,_:CSS}));sU();on(c,PE,()=>(pT=F(),U&&O()&&(vI(.08),I(1))));on(c,PM,()=>pT=F());on(c,'toggle',()=>(O()?(pt(),aT=F(),I(1),sy()):(y0(),xR(),cx0()),s0()));let cp0=qs(r,`[${D}card="context"]`);cp0&&(ib(cp0,H(SP,PI('cb','chip-minibar',AH1),[H('i')]),B(CX+'ring')?.nextSibling||cp0[FC]),[PE,CL].map(k=>on(cp0,k,()=>(aT=F(),sy()))));if(Y){cB=HB(PI('cmp','compact',{[HD]:!0,title:T(10),_:CP}));on(cB,CL,e=>(stp(e),fC()));bt=HB(PI('btn',VL+'toggle',{[D+'mode']:J,[A2]:J===V0,_:L1(J===V0)}));on(bt,CL,e=>(stp(e),sV(J!==V0)));ap(Y,H(SP,{c:PV0+'acts',[IA]:1},[cB,bt]));let lx=0;on(Y,PD,e=>(pT=F(),J===V0&&!cl(e.target,'button,a,select,input')&&(dg=!0,lx=+e.clientX||0,sa(Y,{[DT]:1}),I(1))));on(W,PM,e=>{if(!dg)return;let x=+e.clientX||0,d=x-lx;lx=x;a0(d)>=1&&U&&(vI(cp(d*.16,-3.2,3.2)),!rf&&vS(),I(0))},!0);Z('up|cancel').map(k=>on(W,PT+k,()=>dg&&(dg=!1,ra(Y,DT)),!0))}pE=HP('strong',VL+'pct');sl=V('slot');rE=HP(DV,VL+'rate',{c:PV0+'ft'});ib(c,H('aside',PI('rail',VL+'rail'),[V('well',[V('hd',[H(SP,{_:'CTX'}),pE]),sl,rE])]),c[FC]);let hS=v=>z.hs!==v&&(z.hs=v,sg.map((x,k)=>sa(x,{[D+'hover']:k===v?1:0})),u0(),U&&O()&&(vS(),I(0)));sg=[0,1,2].map(i=>{let s=H(SP,{c:PV0+'seg',[D+'layer-slice']:i});on(s,PE,()=>hS(i));on(s,PT+'leave',()=>z.hs===i&&hS(-1));return s});tL=HP(SP,'telemetry');tR=HP(SP,'capacity');bw=H(DV,PI('bw','minibar'),[V('trk',[...sg,H('i',{c:PV0+'th',[P+'threshold']:85,...AH1})]),V('tl',[tL,tR])]);ins(bw,B(CX+'track'),1);let HQ=(k,h)=>HP(DV,k,{c:PV0+k,[HD]:h});qT=HP(SP,QT+'title');qP=HP(SP,'pace',{c:PV0+'pace'});qB=HQ('qtabs',1);qR=HQ('qrows');qK=HQ('qtask',1);qE=H('section',PI('qt','quotas',{[HD]:!0}),[V('qh',[HS('qtitle',N,[qT,qP]),qB]),qR,qK]);ins(qE,qs(c,'.card-language')||B(CX+'note'));let M0=W.MutationObserver;if(M0){let ws=O(),wO=tZ(),lk=0,cb0=()=>lk||(lk=1,S(()=>{sU();gD(WB)!=='1'&&(wb=!1);if(tZ()||dH())return xR(),xP(),wO=!0;pt();let n=O();(n&&!ws)||wO?(aT=F(),I(1),sy()):I(0);ws=n;wO=!1;s0()}),lk=0);ob=new M0(cb0);let oA=(t,u,h)=>t&&S(()=>ob.observe(t,u?{[AT0]:!0,[AF0]:u,[CH]:!!h}:{[CH]:!0})),kT=[...KS,WB,K+'theme'],db=W.__agDomBus;oA(c,[HD],1);oA(f,[D+'pulse-theme',LY,D+'collection',CL0]);oA(r);db?.subscribe?(o1.push(db.subscribe('pv-attr',cb0,{doc:Q,win:W,observeOptions:{[CH]:!1,subtree:!1,[AT0]:!0,[AF0]:kT}})),oA(de(),[QB])):oA(de(),[...kT,CL0]);lS=dS();tO=new M0(()=>{if(nz()||!E)return;let n=dS();n!==lS&&(lS=n,ig(N))});for(let i of IDS){let n=B(i);n&&S(()=>tO.observe(n,{[CH]:!0,characterData:!0,subtree:!0}))}}pt();lS=dS();return!0},L=(c,s,i)=>{if(s&&s[CC]!==LE){let m=W[ML]||=new Map(),k=c||'';m.delete(k);m.set(k,{at:F(),snap:s,inc:!!i,sig:s.sig||'',tr:s[TT]||(s[CC]===RP?RP:'')});m.size>16&&m.delete(m.keys().next().value)}},rT=(p,t=2e3)=>new P9(r=>{let k=sT(r,t,0),d=v=>(cT(k),r(v||0));P9.resolve(p).then(d,()=>d(0))}),fM=(c,q)=>{let m=W[MK+'Bridge'],c0=c||'',l=W[ML]?.get(c0),i={[CN0]:c,force:!1,[IC]:!!q,...(l?.sig&&l.snap&&(!q||l.inc)?{lastSig:l.sig}:{})},f=W[MK+'Call'],rk=MK+'Resolve',s,k,h,p,u,n=0;return m?.[GM0]?rT(S(()=>m[GM0](i))):f?.call?(s=W[MK+'Inflight']||=new Map(),k=c0+':'+(q?1:0),(h=s.get(c0+':1')||(!q&&s.get(k)))?rT(h):(p=rT(new P9(r=>{let d=9e8+(++qS),o=W[rk],b=(x,v)=>x===d?(n=1,u(),v?.unchanged?(v[TT]===RP&&(px=1),r(l?.snap?(l.at=F(),v.sig&&(l.sig=v.sig),l.snap):0)):(L(c0,v,q),r(v))):o?.(x,v);u=()=>W[rk]===b&&(W[rk]=o);W[rk]=b;try{f(JSON.stringify({id:d,input:i}))}catch{n=1,u(),r(0)}})).finally(()=>(u?.(),s.get(k)===p&&s.delete(k))),n||s.set(k,p),p)):0},sy=async bg=>{if(nz())return xR(),xP(),dG();if(!at())return dG();if(pd)return pd;let a=W.agPulseHost,c=S(()=>{let d=ga(cl(E,C1),CI)||ga(qs(cl(E,CV),C1),CI);return d&&G0.test(d)?d:W.location?.pathname?.match?.(/\/c\/([\da-f-]{36})/i)?.[1]||N})||N,q=O(),h=bg===1&&W[ML]?.get(c||'');if(h&&h.snap&&h.snap[CC]!==LE&&(!q||h.inc)&&F()-h.at<(q||z.sr?2500:4800))return h.snap!==lP&&ig(h.snap),dG();return(pd=(async()=>{let r=0,e=0;if(a?.[GM0]){r=await rT((async()=>a[GM0]({[CN0]:c,force:!1,[IC]:q}))().catch(()=>(e=1,0)),1800);!r&&e&&(r=await rT(S(()=>a[GM0]()),600))}if((!r||!r.groups?.length)&&!a?.__prismFallback){let b=await fM(c,q);if(b){let y=r?.speed,w=b.speed;r=r?{...b,...r,groups:r.groups?.length?r.groups:b.groups,speed:{...w,...y,[TU]:y?.[TU]||w?.[TU]}}:b}}L(c,r,q);!nz()&&E&&ig(r||N);pd=N;return dG()})())},sV=v=>dd||(J=v?V0:B0,S(()=>sG()?.setItem(SK,J)),at(),pt(),v&&I(1),o.onModeChange?.(J)),sA=t=>{let h=!dd&&rB(t);return h?(pf=h,h!==E&&(at(h),sy()),E):E||N},dG=()=>({attached:!!(E&&R&&ic(E)),mode:J,motionTier:gM(),targetFps:g4(),lightPreset:gP(),vialMounted:!!U,vialSettled:vO(),rafActive:!!rf,pollSuspended:!!(dH()||tZ()||aP),pollIntervalMs:cM0,cardOpen:O(),camp:z.c,critical:z.cr,streaming:z.sr,usedFraction:z.f,usedTokens:z.u,[MT0]:z.mx,model:z.m,tps:z.t,latestTps:z.l,ttftSeconds:z.tf,hoveredSlice:z.hs,ratios:z.rt.slice(),quotaGroups:z.gs.length,vialDebug:U?.[DS0]?.()||N}),oV=()=>dd||(dH()?(xR(),xP()):tZ()||(aT=F(),O()&&I(1),sy(),s0())),oI=e=>{let t=e?.target,h=!nz()&&rB(t);h&&h!==E&&(pf=h,(!O()||h===t||h.contains?.(t))&&(at(h),sy()))};on2(Q,'visibilitychange',oV);[PD,'focusin'].map(e=>on2(Q,e,oI,!0));[1,0].map(b=>on2(W,b?'blur':'focus',()=>(wb=!!b,oV())));on2(Q,'keydown',()=>(wb=!1,aT=F()),!0);let pH=W[EB],xH=e=>{S(()=>pH?.(e));if(nz()||!e)return;let h=oH(e.host)?e.host:N,d=h&&h!==E,v=e.event;if(v==='dispose')return d?(pf===h&&(pf=N),0):(dt(),fH()&&at());if(v==='focus')return h&&(pf=h,d&&!O()&&(at(h),ig(e.data||N)));if(v==='card')return h&&(pf=h,d&&at(h)),O()?pt():(y0(),xR(),cx0()),I(O()?1:0),s0();/mount|render/.test(v)&&(!h||!E||!d||(!O()&&!pf&&(pf=h,at(h))))&&(aT=F(),at(),ig(e.data||N))};S(()=>{W[EB]=xH});let ds=()=>{if(dd)return;dd=!0;xP();cln(o2);S(()=>{W[EB]===xH&&(pH?W[EB]=pH:delete W[EB]);[W,G].map(x=>x?.[BK]===A&&delete x[BK])});dt();pf=N;px=0;i0===A&&(i0=N)},A={sync:sy,setVialEnabled:sV,setActiveHost:sA,getActiveHost:()=>E||N,[DS0]:dG,destroy:ds};aM||(i0=A,S(()=>{W[BK]=G[BK]=A}));tZ()||sy();s0();return A};return{STORAGE_KEY:SK,HOST_ID:HID,computeLayerRatios:cR,detectCamp:cM,mountPulseVialBridge:M1}});