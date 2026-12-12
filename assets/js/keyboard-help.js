/* keyboard-help.js (#186) */
(function(){var D=document,G=D.getElementById.bind(D),dlg=G("ic-keys");
function ty(t){if(!t)return false;if(t.isContentEditable)return true;var n=t.tagName;
if(n==="TEXTAREA"||n==="SELECT")return true;
return n==="INPUT"&&" text search email password url tel number ".indexOf(" "+(t.type||"text")+" ")>=0}
D.addEventListener("keydown",function(e){
if(e.metaKey||e.ctrlKey||e.altKey||ty(e.target)||D.querySelector("dialog[open]"))return;
var k=e.key;
if(k==="?"){if(dlg&&dlg.showModal)dlg.showModal()}
else if(k==="t"||k==="d"){var b=G(k==="t"?"ic-theme-toggle":"ic-prefs-toggle");if(b)b.click()}
else if(k==="/"){e.preventDefault();var i=G("site-search-input");
if(i)i.focus();else{var a=D.querySelector('a[href$="/search/"]');if(a)location.href=a.href+"#site-search-input"}}});})();
