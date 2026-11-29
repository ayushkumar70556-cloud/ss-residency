/** Inline script (in <head>) applies the saved theme before first paint — no flash. */
export const THEME_SCRIPT = `try{var t=localStorage.getItem("ssr-theme");if(t)document.documentElement.dataset.theme=t}catch(e){}`;
