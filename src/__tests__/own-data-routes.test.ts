import { ownDataRoutes } from './helpers/own-data';

ownDataRoutes([
  { name: 'GET nx/mine', load: async () => (await import('@/app/api/bff/nx/mine/route')).GET },
  { name: 'POST nx/opportunities', method: 'POST', body: { kind: 'job', title: 'Dev' }, load: async () => (await import('@/app/api/bff/nx/opportunities/route')).POST },
], () => ({ data: { results: [{ handle: 'o', featured: true }], opportunity: { handle: 'o' } } }));
