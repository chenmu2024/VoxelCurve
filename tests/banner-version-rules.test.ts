import {describe,it,expect} from 'vitest';
import {BASIC_PATTERNS,SPECIAL_PATTERNS,PATTERNS,templateFor,emptyDesign,validateBanner} from '../src/core/expansion/banner-v1';
import fixture from './fixtures/banner-version-rules.json';
describe('Pinned Java banner data comparison',()=>{
 it('matches all 42 usable Java 1.21.1 patterns and 8 template groups',()=>{expect([...BASIC_PATTERNS].sort()).toEqual([...fixture.java1211.noItem].sort());expect([...SPECIAL_PATTERNS].sort()).toEqual(Object.keys(fixture.java1211.patternItem).sort());expect(PATTERNS).toHaveLength(42);for(const p of BASIC_PATTERNS)expect(templateFor(p,'java')).toBeUndefined();for(const p of SPECIAL_PATTERNS)expect(templateFor(p,'java')).toBe('minecraft:'+p+'_banner_pattern');});
 it('does not silently apply Java 1.21.1 rules to the 1.21.2 template changes',()=>{expect(fixture.java1211.noItem.filter(p=>!fixture.java1212.noItem.includes(p)).sort()).toEqual(Object.values(fixture.java1212.changedPatternItem).sort());expect(templateFor('bricks','bedrock')).toBe('Field Masoned Banner Pattern');expect(templateFor('curly_border','bedrock')).toBe('Bordure Indented Banner Pattern');expect(()=>validateBanner({...emptyDesign(),gameVersion:'1.21.2'})).toThrow();});
});
