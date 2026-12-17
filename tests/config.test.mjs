import test from 'node:test';import assert from 'node:assert/strict';
import {paths} from '../src/config/routes.mjs';import {officialLinks} from '../src/config/production.mjs';
test('observed route contract',()=>assert.deepEqual(Object.values(paths),['/','/download','/privacy']));
test('official download links',()=>{assert.equal(new URL(officialLinks.download).origin,'https://dawn.xyz');assert.equal(new URL(officialLinks.ios).hostname,'apps.apple.com');assert.equal(new URL(officialLinks.android).hostname,'play.google.com')});
