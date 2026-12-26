
(function(){var t=null;try{t=localStorage.getItem("emv")}catch(e){}
if(t!=="dark"&&t!=="light")t=matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light";
document.documentElement.setAttribute("data-theme",t);document.documentElement.classList.add("js");
document.getElementById("themeColorMeta").content=t==="dark"?"#110E0B":"#F5EFE4"})();
