import {vi,afterEach} from 'vitest';
import {cleanup} from '@testing-library/react';
Object.defineProperty(window,'matchMedia',{writable:true,value:vi.fn(()=>({matches:false,addEventListener:vi.fn(),removeEventListener:vi.fn()}))});
class IO{observe(){}unobserve(){}disconnect(){}}
window.IntersectionObserver=IO;globalThis.IntersectionObserver=IO;
window.scrollTo=vi.fn();Element.prototype.scrollIntoView=vi.fn();
HTMLDialogElement.prototype.showModal=function(){this.open=true;};HTMLDialogElement.prototype.close=function(){this.open=false;};
afterEach(()=>{cleanup();history.replaceState(null,'','#home');});
