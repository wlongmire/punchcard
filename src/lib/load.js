import fs from 'node:fs';
import path from 'node:path';

const ROUTES = { 'Week.dc.html': '/', 'ThisWeek.dc.html': '/this-week', 'Main.dc.html': '/now', 'Trends.dc.html': '/trends', 'Phone.dc.html': '/phone' };

// Split a .dc.html source file into head markup, template and logic.
export function loadScreen(file) {
  let src = fs.readFileSync(path.join(process.cwd(), 'project', file), 'utf8');
  for (const [from, to] of Object.entries(ROUTES)) src = src.split(`href="${from}"`).join(`href="${to}"`);
  const body = src.split('<x-dc>')[1].split('</x-dc>')[0];
  const hm = /<helmet>([\s\S]*?)<\/helmet>/.exec(body);
  const template = body.replace(/<helmet>[\s\S]*?<\/helmet>/, '');
  const script = src.split(/<script type="text\/x-dc"[^>]*>/)[1].split('</script>')[0];
  return { head: hm ? hm[1] : '', template, script };
}
