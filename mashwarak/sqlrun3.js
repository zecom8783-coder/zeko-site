const btns = Array.from(document.querySelectorAll('button'));
const go = btns.find(b => (b.textContent || '').trim() === 'Run query');
if (!go) return 'no-dialog-button:' + btns.map(b=>b.textContent.trim()).filter(Boolean).slice(-12).join('|');
go.click();
await new Promise(r => setTimeout(r, 7000));
return document.body.innerText.slice(-700).replace(/\n+/g, ' | ');
