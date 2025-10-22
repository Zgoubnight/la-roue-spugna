import { Hono } from "hono";
import type { Env } from './core-utils';
import { DrawsEntity } from "./entities";
import { ok, bad } from './core-utils';
const DRAW_ID = "spugna-2024";
export function userRoutes(app: Hono<{ Bindings: Env }>) {
  app.get('/api/draws', async (c) => {
    const drawEntity = new DrawsEntity(c.env, DRAW_ID);
    const state = await drawEntity.getState();
    return ok(c, { ...DrawsEntity.initialState, ...state });
  });
  app.post('/api/draws', async (c) => {
    const { buyer } = (await c.req.json()) as { buyer?: string };
    const drawEntity = new DrawsEntity(c.env, DRAW_ID);
    const state = await drawEntity.getState();
    if (!buyer || !state.acheteurs.includes(buyer)) {
      return bad(c, 'Valid buyer name is required.');
    }
    try {
      const recipients = await drawEntity.performDraw(buyer);
      return ok(c, recipients);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'An unknown error occurred';
      return bad(c, message);
    }
  });
  app.delete('/api/draws', async (c) => {
    const drawEntity = new DrawsEntity(c.env, DRAW_ID);
    await drawEntity.resetDraw();
    return ok(c, { message: 'Draw reset successfully.' });
  });
  app.post('/api/family', async (c) => {
    const { name, isBuyer } = (await c.req.json()) as { name?: string, isBuyer?: boolean };
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return bad(c, 'A valid name is required.');
    }
    const drawEntity = new DrawsEntity(c.env, DRAW_ID);
    const newState = await drawEntity.addPerson(name.trim(), !!isBuyer);
    return ok(c, newState);
  });
  app.delete('/api/family/:name', async (c) => {
    const name = c.req.param('name');
    if (!name) {
      return bad(c, 'A valid name is required.');
    }
    const drawEntity = new DrawsEntity(c.env, DRAW_ID);
    const newState = await drawEntity.deletePerson(name);
    return ok(c, newState);
  });
  app.post('/api/couples', async (c) => {
    const { partner1, partner2 } = (await c.req.json()) as { partner1?: string, partner2?: string };
    if (!partner1 || !partner2 || partner1 === partner2) {
      return bad(c, 'Two different partners are required.');
    }
    const drawEntity = new DrawsEntity(c.env, DRAW_ID);
    const newState = await drawEntity.addCouple(partner1, partner2);
    return ok(c, newState);
  });
  app.put('/api/couples/:id', async (c) => {
    const id = c.req.param('id');
    const { children } = (await c.req.json()) as { children?: string[] };
    if (!id || !Array.isArray(children)) {
      return bad(c, 'Couple ID and a list of children are required.');
    }
    const drawEntity = new DrawsEntity(c.env, DRAW_ID);
    const newState = await drawEntity.updateCouple(id, children);
    return ok(c, newState);
  });
  app.delete('/api/couples/:id', async (c) => {
    const id = c.req.param('id');
    if (!id) {
      return bad(c, 'A valid couple ID is required.');
    }
    const drawEntity = new DrawsEntity(c.env, DRAW_ID);
    const newState = await drawEntity.deleteCouple(id);
    return ok(c, newState);
  });
}