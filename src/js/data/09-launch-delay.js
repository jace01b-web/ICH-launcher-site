/* ======== js_delay.js ======== */
const DELAY_REC=6;                                    // recommended seconds
const loadDelay=()=>{const v=Number(store.get('delay',DELAY_REC));return(isFinite(v)&&v>=0?Math.min(v,60):DELAY_REC)*1000};

