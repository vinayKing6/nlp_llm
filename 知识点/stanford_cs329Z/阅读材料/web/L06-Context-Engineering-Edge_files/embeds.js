"use strict";(()=>{var G=Object.defineProperty;var C=Object.getOwnPropertySymbols;var H=Object.prototype.hasOwnProperty,Y=Object.prototype.propertyIsEnumerable;var y=(n,o,t)=>o in n?G(n,o,{enumerable:!0,configurable:!0,writable:!0,value:t}):n[o]=t,v=(n,o)=>{for(var t in o||(o={}))H.call(o,t)&&y(n,t,o[t]);if(C)for(var t of C(o))Y.call(o,t)&&y(n,t,o[t]);return n};var S=(n,o,t)=>y(n,typeof o!="symbol"?o+"":o,t);function T(n){return`navattic-lightbox-${n}`}function h(n){return new URL(n).pathname.split("/").pop()}var _={demoId:"data-navattic-demo-id",demoUrl:"data-navattic-demo-url",demoTitle:"data-navattic-demo-title"},E={demoUrl:"data-navattic-open",modalId:"data-navattic-modal-id",demoTitle:"data-navattic-title",preload:"data-navattic-preload",allow:"data-navattic-allow"},w="fullscreen; autoplay";var s={demoUrl:"data-navattic-src",lazyLoadSrc:"data-navattic-placeholder-src",buttonText:"data-navattic-button-text",buttonStyles:"data-navattic-button-styles",frostedBackdrop:"data-navattic-frosted-backdrop"},D="Try a demo",d={frameStyles:"data-navattic-frame-styles",browserHeader:"data-navattic-browser-header",frameTitle:"data-navattic-frame-title",framed:"data-navattic-framed"},u={height:36,bgColor:"#F8F9FA",dotColor:"#D8DCE0",dotSize:10,addressBarBgColor:"#EDF0F2",textColor:"#5F6368"};function f(n,o,t){if(!n)return null;try{let e=JSON.parse(n);return typeof e!="object"||e===null||Array.isArray(e)?null:e}catch{return console.warn(`${t}: could not parse ${o} as JSON`),null}}var U={bgColor:"#FFFFFF",borderColor:"#E2E8F0",borderWidth:1,padding:8,borderRadius:16},W=4,N="#FFFFFF";function L(n){if(n.borderRadius!==void 0)return n.borderRadius<=0?0:Math.max(W,n.borderRadius-(n.padding??0))}function M(n,o){let t=document.createElement("div");return t.setAttribute("style",n.getAttribute("style")||""),t.style.boxSizing="border-box",t.style.overflow="hidden",o.bgColor!==void 0&&(t.style.backgroundColor=o.bgColor),o.padding!==void 0&&(t.style.padding=`${o.padding}px`),o.borderRadius!==void 0&&(t.style.borderRadius=`${o.borderRadius}px`),n.insertAdjacentElement("beforebegin",t),t.appendChild(n),n.removeAttribute("style"),t}function K(n,o){M(n,o),n.style.width="100%",n.style.height="100%",n.style.display="block",n.style.backgroundColor=N,n.style.overflow="hidden",(o.borderWidth!==void 0||o.borderColor!==void 0)&&(n.style.borderStyle="solid",o.borderWidth!==void 0&&(n.style.borderWidth=`${o.borderWidth}px`),o.borderColor!==void 0&&(n.style.borderColor=o.borderColor));let t=L(o);t!==void 0&&(n.style.borderRadius=`${t}px`)}function z(n,o){let t=document.createElement("div");t.setAttribute("aria-hidden","true"),t.style.display="flex",t.style.alignItems="center",t.style.flex="0 0 auto",t.style.boxSizing="border-box",t.style.height=`${u.height}px`,t.style.padding="0 12px",t.style.gap="6px",t.style.backgroundColor=u.bgColor,t.style.borderBottom=`1px solid ${o}`;for(let r=0;r<3;r++){let a=document.createElement("span");a.style.width=`${u.dotSize}px`,a.style.height=`${u.dotSize}px`,a.style.borderRadius="50%",a.style.flex="0 0 auto",a.style.backgroundColor=u.dotColor,t.appendChild(a)}let e=document.createElement("div");return e.style.flex="1 1 auto",e.style.minWidth="0",e.style.maxWidth="480px",e.style.margin="0 auto",e.style.padding="3px 12px",e.style.borderRadius="999px",e.style.backgroundColor=u.addressBarBgColor,e.style.color=u.textColor,e.style.fontFamily="system-ui, sans-serif",e.style.fontSize="12px",e.style.lineHeight="18px",e.style.minHeight="18px",e.style.textAlign="center",e.style.whiteSpace="nowrap",e.style.overflow="hidden",e.style.textOverflow="ellipsis",e.textContent=n,t.appendChild(e),t}function X(n,o,t){let e=M(n,o),r=document.createElement("div");r.style.display="flex",r.style.flexDirection="column",r.style.height="100%",r.style.boxSizing="border-box",r.style.overflow="hidden",(o.borderWidth!==void 0||o.borderColor!==void 0)&&(r.style.borderStyle="solid",o.borderWidth!==void 0&&(r.style.borderWidth=`${o.borderWidth}px`),o.borderColor!==void 0&&(r.style.borderColor=o.borderColor));let a=L(o);a!==void 0&&(r.style.borderRadius=`${a}px`);let i=o.borderColor??U.borderColor;r.appendChild(z(t,i)),r.appendChild(n),e.appendChild(r),n.style.width="100%",n.style.flex="1 1 0",n.style.minHeight="0",n.style.display="block",n.style.backgroundColor=N,n.style.borderStyle="none"}var A=class n{static getLightboxByUrl(o){let t=h(o);if(!t)throw new Error("Navattic-Embed: Invalid demo url. Cannot extract demo id.");let e=T(t);return document.getElementById(e)}static initPopup(o,t){let e=this.getLightboxByUrl(o);if(e)console.log("Navattic-Embed: Lightbox already exists"),t&&e.configure(t);else{let r=h(o);if(!r)throw new Error("Navattic-Embed: Invalid demo url. Cannot extract demo id.");let a=this.createPopupElement(r,o,t);document.body.appendChild(a)}}static preloadPopup(o,t){return this.initPopup(o,{title:t,preload:!0})}static openPopup(o){let t=h(o);if(!t)throw new Error("Navattic-Embed: Invalid demo url. Cannot extract demo id.");let e=T(t),r=document.getElementById(e);r?r.open():console.log("Navattic-Embed: Lightbox not found.")}static createPopupElement(o,t,e){let r=document.createElement("navattic-lightbox");e&&r.configure(e);let a=T(o);return r.setAttribute("id",a),r.setAttribute(_.demoId,o),r.setAttribute(_.demoUrl,t),r}static loadEmbeds(){document.querySelectorAll(`iframe[${d.frameStyles}]:not([${d.framed}])`).forEach(e=>{let r=f(e.getAttribute(d.frameStyles),d.frameStyles,"Navattic-Embed");if(!r){e.setAttribute(d.framed,"skipped");return}if(e.setAttribute(d.framed,"true"),e.getAttribute(d.browserHeader)==="true"){let a=e.getAttribute(d.frameTitle)??"";X(e,r,a)}else K(e,r)}),document.querySelectorAll(`iframe[${s.demoUrl}]:not([src])`).forEach(e=>{let r=e.dataset.navatticSrc,a=e.dataset.navatticPlaceholderSrc;if(r)if(a){let i=document.createElement("navattic-lazy-loader");i.setAttribute(s.demoUrl,r),i.setAttribute(s.lazyLoadSrc,a),e.dataset.navatticButtonText&&i.setAttribute(s.buttonText,e.dataset.navatticButtonText),e.dataset.navatticButtonStyles&&i.setAttribute(s.buttonStyles,e.dataset.navatticButtonStyles),e.dataset.navatticFrostedBackdrop&&i.setAttribute(s.frostedBackdrop,e.dataset.navatticFrostedBackdrop),e.getAttribute(d.framed)==="true"&&i.setAttribute(d.framed,"true"),i.setAttribute("style",e.getAttribute("style")||""),e.style.display="none",e.setAttribute("src",r),e.insertAdjacentElement("afterend",i),new MutationObserver(b=>{for(let g of b)g.type==="attributes"&&g.attributeName==="style"&&(i.setAttribute("style",e.getAttribute("style")||""),i.style.display="block")}).observe(e,{attributes:!0,attributeFilter:["style"]})}else e.setAttribute("src",r)})}static initPopups(){function o(r){let p=r.target.closest("[data-navattic-open]").getAttribute(E.modalId);if(!p)return;let b=document.getElementById(p);b&&b.open()}function t(r){let a=r.getAttribute(E.demoUrl);if(!a){console.log(`Navattic-Embed: Invalid ${E.demoUrl} attribute. Cannot initialize demo.`);return}let i=h(a);if(!i){console.log("Navattic-Embed: Invalid demo url. Cannot extract demo id.");return}let p=r.getAttribute(E.demoTitle)||"",g=(r.getAttribute(E.preload)||"true").toLowerCase()==="true",B=r.getAttribute(E.allow)||void 0,O=n.createPopupElement(i,a,{title:p,preload:g,allow:B});document.body.appendChild(O),r.setAttribute(E.modalId,O.id),r.addEventListener("click",o)}document.querySelectorAll("[data-navattic-open]").forEach(t)}};var j=[["bgColor","--nv-btn-bg"],["bgColorHover","--nv-btn-bg-hover"],["bgColorActive","--nv-btn-bg-active"],["textColor","--nv-btn-text"],["textColorHover","--nv-btn-text-hover"],["borderColor","--nv-btn-border"],["borderColorHover","--nv-btn-border-hover"],["borderColorActive","--nv-btn-border-active"],["shadow","--nv-btn-shadow"],["shadowHover","--nv-btn-shadow-hover"],["shadowActive","--nv-btn-shadow-active"]],$=[["paddingHorizontal","--nv-btn-px"],["paddingVertical","--nv-btn-py"],["borderRadius","--nv-btn-radius"]];function F(n,o){for(let[t,e]of j){let r=o[t];typeof r=="string"&&n.style.setProperty(e,r)}for(let[t,e]of $){let r=o[t];typeof r=="number"&&Number.isFinite(r)&&n.style.setProperty(e,`${r}px`)}typeof o.fontWeight=="number"&&Number.isFinite(o.fontWeight)&&n.style.setProperty("--nv-btn-font-weight",`${o.fontWeight}`)}function k({containerStyle:n,buttonText:o,framed:t}){return`
    <style>
      #overlay {
        opacity: 0.4;
      }
      #overlay:hover,
      #overlay:has(+ button:hover) {
        opacity: 0.35;
      }
      /* Element opacity would fade the blurred backdrop along with the
         overlay, muting the blur to near-invisible \u2014 so the frosted dim comes
         from background alpha (slate-700 at the same 40%/35%) instead. */
      #overlay.frosted {
        opacity: 1;
        background-color: rgb(51 65 85 / 0.4);
        -webkit-backdrop-filter: blur(4px);
        backdrop-filter: blur(4px);
      }
      #overlay.frosted:hover,
      #overlay.frosted:has(+ button:hover) {
        background-color: rgb(51 65 85 / 0.35);
      }
      #lazy-load-button {
        background-color: var(--nv-btn-bg, #fff);
        color: var(--nv-btn-text, currentColor);
        border: 1px solid var(--nv-btn-border, oklch(55.1% 0.027 264.364));
        box-shadow: var(
          --nv-btn-shadow,
          0 1px 3px 0 #0000001a,
          0 1px 2px -1px #0000001a
        );
        font-weight: var(--nv-btn-font-weight, 500);
        padding: var(--nv-btn-py, 6px) var(--nv-btn-px, 6px);
        border-radius: var(--nv-btn-radius, 0.75rem);
      }
      #lazy-load-button:hover {
        background-color: var(--nv-btn-bg-hover, var(--nv-btn-bg, #fff));
        color: var(--nv-btn-text-hover, var(--nv-btn-text, currentColor));
        border-color: var(
          --nv-btn-border-hover,
          var(--nv-btn-border, oklch(55.1% 0.027 264.364))
        );
        box-shadow: var(
          --nv-btn-shadow-hover,
          var(--nv-btn-shadow, 0 1px 3px 0 #0000001a, 0 1px 2px -1px #0000001a)
        );
      }
      #lazy-load-button:active {
        background-color: var(
          --nv-btn-bg-active,
          var(--nv-btn-bg-hover, var(--nv-btn-bg, #fff))
        );
        border-color: var(
          --nv-btn-border-active,
          var(--nv-btn-border-hover, var(--nv-btn-border, oklch(55.1% 0.027 264.364)))
        );
        box-shadow: var(
          --nv-btn-shadow-active,
          var(
            --nv-btn-shadow-hover,
            var(--nv-btn-shadow, 0 1px 3px 0 #0000001a, 0 1px 2px -1px #0000001a)
          )
        );
      }
      #lazy-load-button svg {
        stroke: var(--nv-btn-text, rgb(147 51 234));
      }
    </style>
    <div style="${t?"width: 100%; height: 100%":n}">
      <div
        id="placeholder"
        class="relative flex h-full w-full cursor-pointer items-center justify-center overflow-hidden bg-cover bg-no-repeat transition-all${t?"":" rounded-xl border border-gray-300"}"
      >
        <div id="overlay" class="absolute inset-0 bg-slate-700 opacity-40"></div>
        <button
          id="lazy-load-button"
          class="relative flex items-center gap-1.5 text-sm hover:scale-105"
        >
          <svg
            width="16px"
            height="16px"
            viewBox="0 0 24 24"
            fill="none"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="m9 9 5 12 1.8-5.2L21 14Z"></path>
            <path d="M7.2 2.2 8 5.1"></path>
            <path d="m5.1 8-2.9-.8"></path>
            <path d="M14 4.1 12 6"></path>
            <path d="m6 12-1.9 2"></path>
          </svg>
          ${o}
        </button>
      </div>
    </div>
  `}var I=`/*! tailwindcss v4.1.18 | MIT License | https://tailwindcss.com */
@layer properties{@supports (((-webkit-hyphens:none)) and (not (margin-trim:inline))) or ((-moz-orient:inline) and (not (color:rgb(from red r g b)))){*,:before,:after,::backdrop{--tw-rotate-x:initial;--tw-rotate-y:initial;--tw-rotate-z:initial;--tw-skew-x:initial;--tw-skew-y:initial;--tw-border-style:solid;--tw-font-weight:initial;--tw-shadow:0 0 #0000;--tw-shadow-color:initial;--tw-shadow-alpha:100%;--tw-inset-shadow:0 0 #0000;--tw-inset-shadow-color:initial;--tw-inset-shadow-alpha:100%;--tw-ring-color:initial;--tw-ring-shadow:0 0 #0000;--tw-inset-ring-color:initial;--tw-inset-ring-shadow:0 0 #0000;--tw-ring-inset:initial;--tw-ring-offset-width:0px;--tw-ring-offset-color:#fff;--tw-ring-offset-shadow:0 0 #0000;--tw-blur:initial;--tw-brightness:initial;--tw-contrast:initial;--tw-grayscale:initial;--tw-hue-rotate:initial;--tw-invert:initial;--tw-opacity:initial;--tw-saturate:initial;--tw-sepia:initial;--tw-drop-shadow:initial;--tw-drop-shadow-color:initial;--tw-drop-shadow-alpha:100%;--tw-drop-shadow-size:initial;--tw-backdrop-blur:initial;--tw-backdrop-brightness:initial;--tw-backdrop-contrast:initial;--tw-backdrop-grayscale:initial;--tw-backdrop-hue-rotate:initial;--tw-backdrop-invert:initial;--tw-backdrop-opacity:initial;--tw-backdrop-saturate:initial;--tw-backdrop-sepia:initial;--tw-scale-x:1;--tw-scale-y:1;--tw-scale-z:1}}}@layer theme{:root,:host{--font-sans:ui-sans-serif,system-ui,sans-serif,"Apple Color Emoji","Segoe UI Emoji","Segoe UI Symbol","Noto Color Emoji";--font-mono:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,"Liberation Mono","Courier New",monospace;--color-slate-700:oklch(37.2% .044 257.287);--color-gray-50:oklch(98.5% .002 247.839);--color-gray-100:oklch(96.7% .003 264.542);--color-gray-200:oklch(92.8% .006 264.531);--color-gray-300:oklch(87.2% .01 258.338);--color-gray-800:oklch(27.8% .033 256.848);--color-gray-900:oklch(21% .034 264.665);--color-white:#fff;--font-weight-medium:500;--radius-sm:.25rem;--radius-lg:.5rem;--radius-xl:.75rem;--default-transition-duration:.15s;--default-transition-timing-function:cubic-bezier(.4,0,.2,1);--default-font-family:var(--font-sans);--default-mono-font-family:var(--font-mono);--spacing-0:0px;--spacing-1:4px;--spacing-2:8px;--spacing-3:12px;--spacing-4:16px;--spacing-20:80px;--spacing-1_5:6px;--spacing-3_5:14px;--text-sm:14px;--text-sm--line-height:20px;--text-base:16px;--text-base--line-height:24px}}@layer base{*,:after,:before,::backdrop{box-sizing:border-box;border:0 solid;margin:0;padding:0}::file-selector-button{box-sizing:border-box;border:0 solid;margin:0;padding:0}html,:host{-webkit-text-size-adjust:100%;tab-size:4;line-height:1.5;font-family:var(--default-font-family,ui-sans-serif,system-ui,sans-serif,"Apple Color Emoji","Segoe UI Emoji","Segoe UI Symbol","Noto Color Emoji");font-feature-settings:var(--default-font-feature-settings,normal);font-variation-settings:var(--default-font-variation-settings,normal);-webkit-tap-highlight-color:transparent}hr{height:0;color:inherit;border-top-width:1px}abbr:where([title]){-webkit-text-decoration:underline dotted;text-decoration:underline dotted}h1,h2,h3,h4,h5,h6{font-size:inherit;font-weight:inherit}a{color:inherit;-webkit-text-decoration:inherit;-webkit-text-decoration:inherit;-webkit-text-decoration:inherit;text-decoration:inherit}b,strong{font-weight:bolder}code,kbd,samp,pre{font-family:var(--default-mono-font-family,ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,"Liberation Mono","Courier New",monospace);font-feature-settings:var(--default-mono-font-feature-settings,normal);font-variation-settings:var(--default-mono-font-variation-settings,normal);font-size:1em}small{font-size:80%}sub,sup{vertical-align:baseline;font-size:75%;line-height:0;position:relative}sub{bottom:-.25em}sup{top:-.5em}table{text-indent:0;border-color:inherit;border-collapse:collapse}:-moz-focusring{outline:auto}progress{vertical-align:baseline}summary{display:list-item}ol,ul,menu{list-style:none}img,svg,video,canvas,audio,iframe,embed,object{vertical-align:middle;display:block}img,video{max-width:100%;height:auto}button,input,select,optgroup,textarea{font:inherit;font-feature-settings:inherit;font-variation-settings:inherit;letter-spacing:inherit;color:inherit;opacity:1;background-color:#0000;border-radius:0}::file-selector-button{font:inherit;font-feature-settings:inherit;font-variation-settings:inherit;letter-spacing:inherit;color:inherit;opacity:1;background-color:#0000;border-radius:0}:where(select:is([multiple],[size])) optgroup{font-weight:bolder}:where(select:is([multiple],[size])) optgroup option{padding-inline-start:20px}::file-selector-button{margin-inline-end:4px}::placeholder{opacity:1}@supports (not ((-webkit-appearance:-apple-pay-button))) or (contain-intrinsic-size:1px){::placeholder{color:currentColor}@supports (color:color-mix(in lab, red, red)){::placeholder{color:color-mix(in oklab,currentcolor 50%,transparent)}}}textarea{resize:vertical}::-webkit-search-decoration{-webkit-appearance:none}::-webkit-date-and-time-value{min-height:1lh;text-align:inherit}::-webkit-datetime-edit{display:inline-flex}::-webkit-datetime-edit-fields-wrapper{padding:0}::-webkit-datetime-edit{padding-block:0}::-webkit-datetime-edit-year-field{padding-block:0}::-webkit-datetime-edit-month-field{padding-block:0}::-webkit-datetime-edit-day-field{padding-block:0}::-webkit-datetime-edit-hour-field{padding-block:0}::-webkit-datetime-edit-minute-field{padding-block:0}::-webkit-datetime-edit-second-field{padding-block:0}::-webkit-datetime-edit-millisecond-field{padding-block:0}::-webkit-datetime-edit-meridiem-field{padding-block:0}::-webkit-calendar-picker-indicator{line-height:1}:-moz-ui-invalid{box-shadow:none}button,input:where([type=button],[type=reset],[type=submit]){appearance:button}::file-selector-button{appearance:button}::-webkit-inner-spin-button{height:auto}::-webkit-outer-spin-button{height:auto}[hidden]:where(:not([hidden=until-found])){display:none!important}*,:after,:before,::backdrop{border-color:var(--color-gray-200,currentcolor)}::file-selector-button{border-color:var(--color-gray-200,currentcolor)}}@layer components;@layer utilities{.pointer-events-auto{pointer-events:auto}.absolute{position:absolute}.fixed{position:fixed}.relative{position:relative}.inset-0{inset:var(--spacing-0)}.z-999999999{z-index:999999999}.container{width:100%}@media (min-width:40rem){.container{max-width:40rem}}@media (min-width:48rem){.container{max-width:48rem}}@media (min-width:64rem){.container{max-width:64rem}}@media (min-width:80rem){.container{max-width:80rem}}@media (min-width:96rem){.container{max-width:96rem}}.flex{display:flex}.hidden{display:none}.inline{display:inline}.inline-flex{display:inline-flex}.h-3\\.5{height:var(--spacing-3_5)}.h-4{height:var(--spacing-4)}.h-\\[50px\\]{height:50px}.h-\\[92vh\\]{height:92vh}.h-full{height:100%}.min-h-screen{min-height:100vh}.w-3\\.5{width:var(--spacing-3_5)}.w-4{width:var(--spacing-4)}.w-full{width:100%}.max-w-\\[92vw\\]{max-width:92vw}.transform{transform:var(--tw-rotate-x,)var(--tw-rotate-y,)var(--tw-rotate-z,)var(--tw-skew-x,)var(--tw-skew-y,)}.cursor-pointer{cursor:pointer}.flex-col{flex-direction:column}.items-center{align-items:center}.items-start{align-items:flex-start}.justify-between{justify-content:space-between}.justify-center{justify-content:center}.gap-1\\.5{gap:var(--spacing-1_5)}.gap-x-2{column-gap:var(--spacing-2)}.self-center{align-self:center}.truncate{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.overflow-hidden{overflow:hidden}.overflow-y-auto{overflow-y:auto}.rounded-full{border-radius:3.40282e38px}.rounded-lg{border-radius:var(--radius-lg)}.rounded-sm{border-radius:var(--radius-sm)}.rounded-xl{border-radius:var(--radius-xl)}.border{border-style:var(--tw-border-style);border-width:1px}.border-b{border-bottom-style:var(--tw-border-style);border-bottom-width:1px}.border-gray-300{border-color:var(--color-gray-300)}.bg-gray-50{background-color:var(--color-gray-50)}.bg-gray-200{background-color:var(--color-gray-200)}.bg-gray-800\\/50{background-color:#1e293980}@supports (color:color-mix(in lab, red, red)){.bg-gray-800\\/50{background-color:color-mix(in oklab,var(--color-gray-800)50%,transparent)}}.bg-slate-700{background-color:var(--color-slate-700)}.bg-white{background-color:var(--color-white)}.bg-cover{background-size:cover}.bg-no-repeat{background-repeat:no-repeat}.p-1{padding:var(--spacing-1)}.px-2{padding-inline:var(--spacing-2)}.px-3{padding-inline:var(--spacing-3)}.px-4{padding-inline:var(--spacing-4)}.py-1{padding-block:var(--spacing-1)}.pt-4{padding-top:var(--spacing-4)}.pb-20{padding-bottom:var(--spacing-20)}.text-center{text-align:center}.text-left{text-align:left}.align-bottom{vertical-align:bottom}.text-base{font-size:var(--text-base);line-height:var(--tw-leading,var(--text-base--line-height))}.text-sm{font-size:var(--text-sm);line-height:var(--tw-leading,var(--text-sm--line-height))}.font-medium{--tw-font-weight:var(--font-weight-medium);font-weight:var(--font-weight-medium)}.text-gray-900{color:var(--color-gray-900)}.opacity-40{opacity:.4}.shadow{--tw-shadow:0 1px 3px 0 var(--tw-shadow-color,#0000001a),0 1px 2px -1px var(--tw-shadow-color,#0000001a);box-shadow:var(--tw-inset-shadow),var(--tw-inset-ring-shadow),var(--tw-ring-offset-shadow),var(--tw-ring-shadow),var(--tw-shadow)}.shadow-xl{--tw-shadow:0 20px 25px -5px var(--tw-shadow-color,#0000001a),0 8px 10px -6px var(--tw-shadow-color,#0000001a);box-shadow:var(--tw-inset-shadow),var(--tw-inset-ring-shadow),var(--tw-ring-offset-shadow),var(--tw-ring-shadow),var(--tw-shadow)}.ring-4{--tw-ring-shadow:var(--tw-ring-inset,)0 0 0 calc(4px + var(--tw-ring-offset-width))var(--tw-ring-color,currentcolor);box-shadow:var(--tw-inset-shadow),var(--tw-inset-ring-shadow),var(--tw-ring-offset-shadow),var(--tw-ring-shadow),var(--tw-shadow)}.ring-gray-900\\/30{--tw-ring-color:#1018284d}@supports (color:color-mix(in lab, red, red)){.ring-gray-900\\/30{--tw-ring-color:color-mix(in oklab,var(--color-gray-900)30%,transparent)}}.blur{--tw-blur:blur(8px);filter:var(--tw-blur,)var(--tw-brightness,)var(--tw-contrast,)var(--tw-grayscale,)var(--tw-hue-rotate,)var(--tw-invert,)var(--tw-saturate,)var(--tw-sepia,)var(--tw-drop-shadow,)}.backdrop-filter{-webkit-backdrop-filter:var(--tw-backdrop-blur,)var(--tw-backdrop-brightness,)var(--tw-backdrop-contrast,)var(--tw-backdrop-grayscale,)var(--tw-backdrop-hue-rotate,)var(--tw-backdrop-invert,)var(--tw-backdrop-opacity,)var(--tw-backdrop-saturate,)var(--tw-backdrop-sepia,);backdrop-filter:var(--tw-backdrop-blur,)var(--tw-backdrop-brightness,)var(--tw-backdrop-contrast,)var(--tw-backdrop-grayscale,)var(--tw-backdrop-hue-rotate,)var(--tw-backdrop-invert,)var(--tw-backdrop-opacity,)var(--tw-backdrop-saturate,)var(--tw-backdrop-sepia,)}.transition-all{transition-property:all;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}@media (hover:hover){.hover\\:scale-105:hover{--tw-scale-x:105%;--tw-scale-y:105%;--tw-scale-z:105%;scale:var(--tw-scale-x)var(--tw-scale-y)}.hover\\:bg-gray-100:hover{background-color:var(--color-gray-100)}}@media (min-width:40rem){.sm\\:block{display:block}.sm\\:inline-block{display:inline-block}.sm\\:h-screen{height:100vh}.sm\\:p-0{padding:var(--spacing-0)}.sm\\:align-middle{vertical-align:middle}}}@property --tw-rotate-x{syntax:"*";inherits:false}@property --tw-rotate-y{syntax:"*";inherits:false}@property --tw-rotate-z{syntax:"*";inherits:false}@property --tw-skew-x{syntax:"*";inherits:false}@property --tw-skew-y{syntax:"*";inherits:false}@property --tw-border-style{syntax:"*";inherits:false;initial-value:solid}@property --tw-font-weight{syntax:"*";inherits:false}@property --tw-shadow{syntax:"*";inherits:false;initial-value:0 0 #0000}@property --tw-shadow-color{syntax:"*";inherits:false}@property --tw-shadow-alpha{syntax:"<percentage>";inherits:false;initial-value:100%}@property --tw-inset-shadow{syntax:"*";inherits:false;initial-value:0 0 #0000}@property --tw-inset-shadow-color{syntax:"*";inherits:false}@property --tw-inset-shadow-alpha{syntax:"<percentage>";inherits:false;initial-value:100%}@property --tw-ring-color{syntax:"*";inherits:false}@property --tw-ring-shadow{syntax:"*";inherits:false;initial-value:0 0 #0000}@property --tw-inset-ring-color{syntax:"*";inherits:false}@property --tw-inset-ring-shadow{syntax:"*";inherits:false;initial-value:0 0 #0000}@property --tw-ring-inset{syntax:"*";inherits:false}@property --tw-ring-offset-width{syntax:"<length>";inherits:false;initial-value:0}@property --tw-ring-offset-color{syntax:"*";inherits:false;initial-value:#fff}@property --tw-ring-offset-shadow{syntax:"*";inherits:false;initial-value:0 0 #0000}@property --tw-blur{syntax:"*";inherits:false}@property --tw-brightness{syntax:"*";inherits:false}@property --tw-contrast{syntax:"*";inherits:false}@property --tw-grayscale{syntax:"*";inherits:false}@property --tw-hue-rotate{syntax:"*";inherits:false}@property --tw-invert{syntax:"*";inherits:false}@property --tw-opacity{syntax:"*";inherits:false}@property --tw-saturate{syntax:"*";inherits:false}@property --tw-sepia{syntax:"*";inherits:false}@property --tw-drop-shadow{syntax:"*";inherits:false}@property --tw-drop-shadow-color{syntax:"*";inherits:false}@property --tw-drop-shadow-alpha{syntax:"<percentage>";inherits:false;initial-value:100%}@property --tw-drop-shadow-size{syntax:"*";inherits:false}@property --tw-backdrop-blur{syntax:"*";inherits:false}@property --tw-backdrop-brightness{syntax:"*";inherits:false}@property --tw-backdrop-contrast{syntax:"*";inherits:false}@property --tw-backdrop-grayscale{syntax:"*";inherits:false}@property --tw-backdrop-hue-rotate{syntax:"*";inherits:false}@property --tw-backdrop-invert{syntax:"*";inherits:false}@property --tw-backdrop-opacity{syntax:"*";inherits:false}@property --tw-backdrop-saturate{syntax:"*";inherits:false}@property --tw-backdrop-sepia{syntax:"*";inherits:false}@property --tw-scale-x{syntax:"*";inherits:false;initial-value:1}@property --tw-scale-y{syntax:"*";inherits:false;initial-value:1}@property --tw-scale-z{syntax:"*";inherits:false;initial-value:1}`;var x=class extends HTMLElement{constructor(){super()}connectedCallback(){if(this.attachShadow({mode:"open"}),!this.shadowRoot)console.log("Lightbox: shadowRoot is null");else{if(this.isLazyLoad){this.shadowRoot.innerHTML=k({placeholderUrl:this.placeholderSrc||"",containerStyle:this.getAttribute("style")||"",buttonText:this.buttonText,framed:this.framed});let t=this.shadowRoot.getElementById("placeholder");if(t&&(t.style.backgroundImage=`url("${this.placeholderSrc}")`),this.frostedBackdrop){let a=this.shadowRoot.getElementById("overlay");a&&a.classList.add("frosted")}let e=this.buttonStyles,r=this.shadowRoot.getElementById("lazy-load-button");e&&r&&F(r,e),this.addEventListener("click",this.handleClickOpen.bind(this))}let o=document.createElement("style");o.innerHTML=I+`
        @layer base {
          :host {
            all: initial;
            font-family: ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji";
          }
          * {
            --tw-border-style: solid;
          }
        }
      `,this.shadowRoot.appendChild(o)}}get demoUrl(){let o=this.getAttribute(s.demoUrl);if(!o)throw new Error(`${s.demoUrl} attribute is required`);return o}get isLazyLoad(){return!!this.getAttribute(s.lazyLoadSrc)}get placeholderSrc(){return this.getAttribute(s.lazyLoadSrc)}get buttonText(){return this.getAttribute(s.buttonText)||D}get frostedBackdrop(){let o=this.getAttribute(s.frostedBackdrop);return o!==null&&o!=="false"}get framed(){return this.getAttribute(d.framed)==="true"}get buttonStyles(){return f(this.getAttribute(s.buttonStyles),s.buttonStyles,"LazyLoader")}handleClickOpen(){this.style.display="none";let o=document.querySelector(`[${s.demoUrl}="${this.demoUrl}"]`);o?o.style.display="block":console.error("LazyLoader: Could not find iframe to load"),this.remove()}};var m="__sc_";var Z=`${m}x1`,bt=`${Z}`;var J="nv_date_format";var gt=`[${J}]`;var V="Interactive demo";var vt=`${m}o1${""}`;var Tt=`${m}f1`,ft=`${m}f2`,It=`${m}f3`,xt=`${m}f4`,Rt=`${m}f5`;var tt="launchpad",et="demos",ot="agents",rt=[et,tt],yt=[...rt,ot];var l={TEAMS_MEMBERS_UPSELL:"teams-members-upsell",BOARDS_DEMOS_UPSELL:"boards-demos-upsell",G2_REVIEW:"g2-review",CUSTOMER_SHOWCASE:"customer-showcase-announcement",TEMPLATES:"templates-announcement",STARTER_UPGRADE_DISCOUNT:"starter-upgrade-discount",EASE_OF_USE:"ease-of-use",OFFLINE_MODE:"offline-mode-announcement",COPILOT_PROMPT:"copilot-prompt",DEMO_BUILDER:"demo-builder",SANDBOX_BUILDER:"sandbox-builder",WORKSPACE_CAPTURES:"workspace-captures",INLINE_CAPTURE_EDITOR:"inline-capture-editor",BULK_EDIT_DISCOVERY:"bulk-edit-discovery",SHARED_THEME_EDIT_WARNING:"shared-theme-edit-warning",BLUR_DATA_WARNING:"blur-data-warning",CAPTURE_TRAVERSAL_SHORTCUT:"capture-traversal-shortcut",AGENTS_DISCOVERY_TILE:"agents-discovery-tile",AGENT_DEMO_BUILDER_TOUR_PREFIX:"agent-demo-builder-tour",DEMO_BUILDER_TOUR_PREFIX:"demo-builder-tour",AGENT_DEMO_SETUP_GUIDE_PREFIX:"agent-demo-setup-guide",THEME_BUILDER_TOUR_PREFIX:"theme-builder-tour",INTEGRATIONS_TOUR:"integrations-tour",IDLE_INTEGRATIONS_BANNER:"idle-integrations-banner",CAPTURE_CONVERSION_REQUEST_PREFIX:"capture-conversion-request"};var St=[{slug:l.TEAMS_MEMBERS_UPSELL,name:"Teams Upsell Card",icon:"team",description:"Upsell teams and members",group:"Upsell"},{slug:l.BOARDS_DEMOS_UPSELL,name:"Boards Upsell Card",icon:"grid3x3",description:"Upsell boards and demos",group:"Upsell"},{slug:l.G2_REVIEW,name:"G2 Review Announcement",icon:"logo-g2",description:"Request review with $50 incentive",group:"Nudges"},{slug:l.CUSTOMER_SHOWCASE,name:"Customer Showcase Card",icon:"star",description:"Show showcase starter card",group:"Nudges"},{slug:l.TEMPLATES,name:"Templates Card",icon:"file-text",description:"Show templates starter card",group:"Nudges"},{slug:l.STARTER_UPGRADE_DISCOUNT,name:"Starter Discount Announcement",icon:"tag",description:"Show discount for starter plan upgrade",group:"Upsell"},{slug:l.EASE_OF_USE,name:"Ease of Use Survey",icon:"lightbulb",description:"Survey about product ease of use",group:"Nudges"},{slug:l.OFFLINE_MODE,name:"Offline demos Broadcast",icon:"wifi-off",description:"Announce offline mode",group:"Feature Launches"},{slug:l.COPILOT_PROMPT,name:"Copilot Prompt Modal",icon:"wand-sparkles",description:"Announce Copilot Prompt",group:"Feature Launches"},{slug:l.DEMO_BUILDER,name:"Demo Builder Modal",icon:"layout-grid",description:"Announce new demo builder",group:"Feature Launches"},{slug:l.SANDBOX_BUILDER,name:"Sandbox Builder Modal",icon:"layout-grid",description:"Announce sandbox builder",group:"Feature Launches"},{slug:l.WORKSPACE_CAPTURES,name:"Workspace Captures Modal",icon:"library",description:"Announce workspace captures",group:"Feature Launches"},{slug:l.INLINE_CAPTURE_EDITOR,name:"Inline Capture Editor Modal",icon:"square-mouse-pointer",description:"Announce the inline capture editor",group:"Feature Launches"},{slug:l.BULK_EDIT_DISCOVERY,name:"Bulk Edit Discovery Toast",icon:"layers",description:"Suggest bulk editor after repeated step edits",group:"Nudges"},{slug:l.BLUR_DATA_WARNING,name:"Blur Data Warning Toast",icon:"droplet",description:"Warn that blur hides text visually but keeps it in the capture",group:"Nudges"},{slug:l.CAPTURE_TRAVERSAL_SHORTCUT,name:"Capture Traversal Shortcut Toast",icon:"keyboard",description:"Suggest arrow keys after repeated capture traversal button clicks",group:"Nudges"},{slug:l.AGENTS_DISCOVERY_TILE,name:"Agents Discovery Tile",icon:"globe-pointer",description:"Surface Navattic Agents in the product demos grid",group:"Nudges"}];var c={ENTITY_TAG_MISMATCH:"ENTITY_TAG_MISMATCH",DANGLING_FLOW_REF:"DANGLING_FLOW_REF",FORBIDDEN:"FORBIDDEN",NOT_FOUND:"NOT_FOUND",BAD_INPUT:"BAD_INPUT",CAPTURE_RUN_CONFLICT:"CAPTURE_RUN_CONFLICT",PLAN_LIMIT:"PLAN_LIMIT",CREDITS_EXHAUSTED:"CREDITS_EXHAUSTED",SLUG_CONFLICT:"SLUG_CONFLICT",SLUG_REDIRECT_CONFLICT:"SLUG_REDIRECT_CONFLICT",SLUG_RESERVED:"SLUG_RESERVED",SLUG_INVALID:"SLUG_INVALID",SHARE_LINK_PATH_CONFLICT:"SHARE_LINK_PATH_CONFLICT",UNAUTHENTICATED:"UNAUTHENTICATED",NOT_AUTHORIZED:"NOT_AUTHORIZED",RATE_LIMITED:"RATE_LIMITED",CAPTURE_LOCKED:"CAPTURE_LOCKED",INTEGRATION_AUTH_EXPIRED:"INTEGRATION_AUTH_EXPIRED",INTEGRATION_CONFIG_INVALID:"INTEGRATION_CONFIG_INVALID",INTEGRATION_FIELD_MISSING:"INTEGRATION_FIELD_MISSING",INTEGRATION_FIELD_NOT_WRITABLE:"INTEGRATION_FIELD_NOT_WRITABLE",INTEGRATION_FIELD_VALIDATION:"INTEGRATION_FIELD_VALIDATION",INTEGRATION_OBJECT_MISSING:"INTEGRATION_OBJECT_MISSING",INTEGRATION_PERMISSION_MISSING:"INTEGRATION_PERMISSION_MISSING",INTEGRATION_PLAN_LIMIT_REACHED:"INTEGRATION_PLAN_LIMIT_REACHED",INTEGRATION_RATE_LIMITED:"INTEGRATION_RATE_LIMITED",INTEGRATION_RECORD_CONVERTED:"INTEGRATION_RECORD_CONVERTED",SLACK_CHANNEL_UNAVAILABLE:"SLACK_CHANNEL_UNAVAILABLE",WEBHOOK_DESTINATION_NOT_FOUND:"WEBHOOK_DESTINATION_NOT_FOUND",WEBHOOK_DESTINATION_UNAVAILABLE:"WEBHOOK_DESTINATION_UNAVAILABLE",WEBHOOK_PAYLOAD_TOO_LARGE:"WEBHOOK_PAYLOAD_TOO_LARGE"},wt=new Set([c.UNAUTHENTICATED,c.DANGLING_FLOW_REF,c.BAD_INPUT,c.PLAN_LIMIT,c.CREDITS_EXHAUSTED,c.SLUG_CONFLICT,c.SLUG_REDIRECT_CONFLICT,c.SLUG_RESERVED,c.SLUG_INVALID,c.SHARE_LINK_PATH_CONFLICT,c.CAPTURE_LOCKED,c.INTEGRATION_AUTH_EXPIRED]);var Nt=Symbol("nv_node_ref");var Lt=25*1024*1024;var nt=` <div>
  <div id="root" class="pointer-events-auto" style="visibility:hidden;">
    <div id="backdrop" class="fixed inset-0 z-999999999 bg-gray-800/50"></div>
    <div class="fixed inset-0 z-999999999 overflow-y-auto">
      <div
        id="background"
        class="flex min-h-screen items-start justify-center px-4 pt-4 pb-20 text-center sm:block sm:p-0"
      >
        <span
          class="hidden sm:inline-block sm:h-screen sm:align-middle"
          aria-hidden="true"
        >
        </span>
        <div
          id="modal"
          class="inline-flex h-[92vh] w-full max-w-[92vw] transform flex-col overflow-hidden rounded-lg bg-gray-50 text-left align-bottom shadow-xl ring-4 ring-gray-900/30 transition-all sm:align-middle"
        >
          <div
            class="flex h-[50px] w-full items-center justify-between border-b px-3 text-gray-900"
          >
            <div class="flex items-center gap-x-2 truncate text-sm font-medium">
              <div class="flex items-center justify-center rounded-sm bg-gray-200 p-1">
                <svg
                  xmlns="http:/ /www.w3.org/2000/svg"
                  height="1rem"
                  width="1rem"
                  class="inline h-3.5 w-3.5 self-center"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M21 11V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6" />
                  <path d="m12 12 4 10 1.7-4.3L22 16Z" />
                </svg>
              </div>
              <span class="hidden sm:block">Viewing Interactive Demo</span>
              <div
                id="interactive-demo-title"
                class="truncate rounded-full border border-gray-300 bg-white px-2 py-1 text-sm"
              ></div>
            </div>
            <button
              id="close-demo"
              class="btn-zinc flex items-center rounded-lg border border-gray-300 bg-white px-2 py-1 text-base font-medium hover:bg-gray-100"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="1rem"
                width="1rem"
                class="inline h-4 w-4 self-center"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </div>
          <div id="iframe-container" class="relative h-full w-full"></div>
        </div>
      </div>
    </div>
  </div>
</div>`,P=nt;var at={title:"",onClose:()=>{},preload:!0,allow:w},R=class extends HTMLElement{constructor(){super();S(this,"_config");S(this,"iframeLoaded",!1);this._config=v({},at);let t=P;if(this.attachShadow({mode:"open"}),!this.shadowRoot)console.log("Lightbox: shadowRoot is null");else{this.shadowRoot.innerHTML=t;let e=document.createElement("style");e.innerHTML=I+`
        @layer base {
          :host {
            all: initial;
            font-family: ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji";
          }
          * {
            --tw-border-style: solid;
          }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes fadeOut {
          from { opacity: 1; }
          to { opacity: 0; }
        }
        @keyframes slideIn {
          from { transform: translateY(-20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes slideOut {
          from { transform: translateY(0); opacity: 1; }
          to { transform: translateY(-20px); opacity: 0; }
        }
      `,this.shadowRoot.appendChild(e)}}connectedCallback(){let t=this.shadowRoot?.getElementById("interactive-demo-title");t&&(this.config.title?t.innerText=this.config.title:t.classList.add("hidden")),this.config.preload&&this.insertIframe();let e=this.shadowRoot?.getElementById("close-demo");e&&e.addEventListener("click",this.close.bind(this));let r=p=>{!p.target.closest("#modal")&&this.close()},a=this.shadowRoot?.getElementById("background");a&&a.addEventListener("click",r);let i=p=>{p.key==="Escape"&&this.close()};document.addEventListener("keydown",i)}get demoUrl(){let t=this.getAttribute(_.demoUrl);if(!t)throw new Error(`${_.demoUrl} attribute is required`);return t}get modalId(){let t=this.getAttribute(_.demoId);if(!t)throw new Error(`${_.demoId} attribute is required`);return t}configure(t){this._config=v(v({},this._config),t)}get config(){return this._config}open(){this.iframeLoaded||this.insertIframe();let t=this.shadowRoot?.getElementById("root"),e=this.shadowRoot?.getElementById("modal"),r=this.shadowRoot?.getElementById("backdrop");t&&(t.style.visibility="visible"),r&&(r.style.animation="fadeIn 0.5s ease-out forwards"),e&&(e.style.animation="slideIn 0.3s ease-out forwards");let a=this.shadowRoot?.querySelector("iframe");a&&(a.style.display="block")}close(){let t=this.shadowRoot?.getElementById("root"),e=this.shadowRoot?.getElementById("modal"),r=this.shadowRoot?.getElementById("backdrop");this.shadowRoot?.querySelector("iframe")?.contentWindow?.postMessage({kind:"navattic:pause-voiceover-audio"},"*"),this.config.onClose?.(),r&&(r.style.animation="fadeOut .5s ease-in-out forwards"),e&&(e.style.animation="slideOut 0.3s ease-in-out forwards"),setTimeout(()=>{t&&(t.style.visibility="hidden")},550)}insertIframe(){let t=this.shadowRoot?.getElementById("iframe-container");if(t){let e=document.createElement("iframe");e.style.display="none",e.setAttribute("src",this.demoUrl),e.setAttribute("aria-label",V),e.setAttribute("class","w-full h-full border-none"),e.setAttribute("allow",this.config.allow||w),t.appendChild(e)}else throw new Error("Iframe container not found");this.iframeLoaded=!0}};typeof window<"u"&&!window.NavatticEmbed&&(window.NavatticEmbed=A);customElements.define("navattic-lightbox",R);customElements.define("navattic-lazy-loader",x);document.readyState!=="loading"?A.initPopups():document.addEventListener("DOMContentLoaded",A.initPopups,{once:!0});})();
