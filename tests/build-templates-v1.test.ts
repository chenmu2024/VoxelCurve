import {it,expect} from 'vitest';
import {BUILD_TEMPLATES,buildTemplate} from '../src/core/expansion/build-templates-v1';
import {compose} from '../src/core/expansion/build-project-v1';
import {gridFor} from '../src/core/expansion/build-grid-v1';
it('generates nine collision-free editable exterior models within the limits',()=>{
 for(const {id} of BUILD_TEMPLATES){let last=0;for(const scale of [1,2,3]){const p=buildTemplate(id,scale);expect(p.components.length).toBeGreaterThanOrEqual(4);expect(p.components.length).toBeLessThanOrEqual(16);const g=gridFor(p);expect(g.count).toBeGreaterThan(last);expect(g.count).toBeLessThanOrEqual(1_000_000);expect(g.cells.length).toBeLessThanOrEqual(2_000_000);expect(g.materials.reduce((n,[,count])=>n+count,0)).toBe(g.count);last=g.count;}}
},30000);
it('rejects invalid multiplier and uses actual hemisphere for observatory',()=>{expect(()=>buildTemplate('lighthouse',4)).toThrow();const p=buildTemplate('observatory',1);expect(p.components.some(c=>c.shape.shape==='hemisphere'&&c.shape.openBottom)).toBe(true);expect(compose(p).size).toBeGreaterThan(0);});
