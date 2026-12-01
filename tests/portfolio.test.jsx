import {describe,it,expect,vi} from 'vitest';
import {render,screen,fireEvent,waitFor} from '@testing-library/react';
import App from '../src/App';
import designs from '../src/data/designs.json';
import {filterDesigns} from '../src/components/Gallery';
import {clampPage} from '../src/components/DesignViewer';
import {applyRevealEntry} from '../src/hooks/useMotion';

describe('Collection integrity',()=>{
 it('retains all original content and exact folder subcategories',()=>{
  expect(designs).toHaveLength(581);expect(designs.reduce((n,p)=>n+(p.pages?.length||0),0)).toBe(235);
  expect(filterDesigns(designs,'DTC Meta Ads','All collections','')).toHaveLength(6);
  expect(filterDesigns(designs,'Meta / Google Ads Creatives','SaaS Pmax Google ads','')).toHaveLength(128);
  expect(filterDesigns(designs,'All work','All collections','Black Caviar')).toHaveLength(28);
  expect(filterDesigns(designs,'Newsletter Design','All collections','')).toHaveLength(0);
 });
 it('clamps invalid document deep links to a valid page',()=>{expect(clampPage(NaN,14)).toBe(0);expect(clampPage(-8,14)).toBe(0);expect(clampPage(99,14)).toBe(13);});
});
describe('Reversible scroll motion',()=>{
 it('replays after leaving above and below the viewport',()=>{
  const target=document.createElement('section');
  applyRevealEntry({target,isIntersecting:true,boundingClientRect:{bottom:500}});expect(target.dataset.visible).toBe('true');
  applyRevealEntry({target,isIntersecting:false,boundingClientRect:{bottom:-10}});expect(target.dataset.visible).toBe('false');expect(target.dataset.enterFrom).toBe('up');
  applyRevealEntry({target,isIntersecting:true,boundingClientRect:{bottom:100}});expect(target.dataset.visible).toBe('true');
  applyRevealEntry({target,isIntersecting:false,boundingClientRect:{bottom:1800}});expect(target.dataset.enterFrom).toBe('down');
 });
 it('keeps content visible with reduced motion enabled',()=>{
  window.matchMedia.mockReturnValueOnce({matches:true,addEventListener:vi.fn(),removeEventListener:vi.fn()});render(<App/>);expect(document.querySelectorAll('[data-motion=reveal]').length).toBe(0);
 });
});
describe('React portfolio interactions',()=>{
 it('paginates filtered results without accumulating cards and handles boundaries',()=>{
  render(<App/>);fireEvent.change(screen.getByRole('searchbox',{name:'Search designs'}),{target:{value:'Black Caviar'}});
  const cards=()=>document.querySelectorAll('#gallery .gallery-card');
  expect(screen.getByText('Showing 1–12 of 28 design entries · Page 1 of 3')).toBeTruthy();expect(cards()).toHaveLength(12);
  const first=cards()[0].getAttribute('aria-label');
  expect(screen.getByRole('button',{name:'Previous collection page'}).disabled).toBe(true);
  fireEvent.click(screen.getByRole('button',{name:'Next collection page'}));
  expect(screen.getByText('Showing 13–24 of 28 design entries · Page 2 of 3')).toBeTruthy();expect(cards()).toHaveLength(12);expect(cards()[0].getAttribute('aria-label')).not.toBe(first);
  expect(document.activeElement).toBe(document.getElementById('gallery'));
  expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({behavior:'smooth',block:'start'});
  fireEvent.click(screen.getByRole('button',{name:'Go to collection page 3'}));expect(cards()).toHaveLength(4);
  expect(screen.getByText('Showing 25–28 of 28 design entries · Page 3 of 3')).toBeTruthy();expect(screen.getByRole('button',{name:'Next collection page'}).disabled).toBe(true);
  fireEvent.click(screen.getByRole('button',{name:'Previous collection page'}));expect(cards()).toHaveLength(12);
  fireEvent.click(screen.getByRole('button',{name:'Go to collection page 1'}));expect(cards()[0].getAttribute('aria-label')).toBe(first);
 });
 it('resets pagination for search, discipline and subcollection changes',()=>{
  render(<App/>);fireEvent.click(screen.getByRole('button',{name:'Go to collection page 49'}));
  expect(screen.getByText('Showing 577–581 of 581 design entries · Page 49 of 49')).toBeTruthy();
  fireEvent.change(screen.getByRole('combobox',{name:'Browse by discipline'}),{target:{value:'Meta / Google Ads Creatives'}});
  expect(screen.getByText('Showing 1–12 of 460 design entries · Page 1 of 39')).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:'Next collection page'}));fireEvent.click(screen.getByRole('button',{name:/SaaS Pmax Google ads/}));
  expect(screen.getByText('Showing 1–12 of 128 design entries · Page 1 of 11')).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:'Next collection page'}));fireEvent.change(screen.getByRole('searchbox'),{target:{value:'no-result-xyz'}});
  expect(screen.getByText('No matching designs')).toBeTruthy();expect(screen.queryByRole('navigation',{name:'Design collection pages'})).toBeNull();
  fireEvent.change(screen.getByRole('searchbox'),{target:{value:''}});expect(screen.getByText('Showing 1–12 of 128 design entries · Page 1 of 11')).toBeTruthy();
  fireEvent.change(screen.getByRole('combobox',{name:'Browse by discipline'}),{target:{value:'Newsletter Design'}});expect(screen.getByText('Collection currently empty')).toBeTruthy();
  fireEvent.change(screen.getByRole('combobox',{name:'Browse by discipline'}),{target:{value:'Brand Identity Design'}});expect(document.querySelectorAll('#gallery .gallery-card')).toHaveLength(8);expect(screen.queryByRole('navigation',{name:'Design collection pages'})).toBeNull();
 });
 it('retains the collection page after viewing a design',async()=>{
  render(<App/>);fireEvent.click(screen.getByRole('button',{name:'Next collection page'}));
  const card=document.querySelector('#gallery .gallery-card');const label=card.getAttribute('aria-label');fireEvent.click(card);
  await waitFor(()=>expect(document.querySelector('dialog')).toBeTruthy());fireEvent.click(screen.getByRole('button',{name:'Close design'}));
  await waitFor(()=>expect(document.querySelector('dialog')).toBeNull());
  expect(screen.getByText('Showing 13–24 of 581 design entries · Page 2 of 49')).toBeTruthy();expect(document.querySelector('#gallery .gallery-card').getAttribute('aria-label')).toBe(label);
 });
 it('opens a deep-linked document, advances pages and closes',async()=>{
  history.replaceState(null,'','#design/drive-1JAouwUWe03hB0QqUGdfXPWtDMuaNu215/page/2');render(<App/>);
  expect(screen.getByText('14-page document · page 2')).toBeTruthy();fireEvent.click(screen.getByRole('button',{name:'Next page'}));expect(screen.getByText('14-page document · page 3')).toBeTruthy();expect(location.hash.endsWith('/page/3')).toBe(true);
  fireEvent.change(screen.getByRole('combobox',{name:'Document page'}),{target:{value:'13'}});expect(screen.getByRole('button',{name:'Next page'}).disabled).toBe(true);
  fireEvent.click(screen.getByRole('button',{name:'Close design'}));await waitFor(()=>expect(document.querySelector('dialog')).toBeNull());expect(document.body.style.overflow).toBe('');
 });
 it('preserves the latest Koonei dates',()=>{
  render(<App/>);expect(screen.getByText('2024–2026')).toBeTruthy();
 });
 it('orders selected experience from most recent to oldest',()=>{
  render(<App/>);
  const companies=[...document.querySelectorAll('#about .experience-row h3')].map(item=>item.textContent);
  expect(companies).toEqual(['Oasis Management Technologies','Koonei','Mind Colony','Utopia Interactive Design & Dev.','Dieupresmoi Designs']);
 });
});

it('supports keyboard navigation in project walkthroughs',()=>{
 history.replaceState(null,'','#project/stackhive');render(<App/>);
 const overview=screen.getByRole('tab',{name:'Overview'});fireEvent.keyDown(overview,{key:'ArrowRight'});
 expect(screen.getByRole('tab',{name:'Browse files'}).getAttribute('aria-selected')).toBe('true');
});
