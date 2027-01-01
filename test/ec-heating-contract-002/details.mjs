// Isolated proposal: the heating card may open HA's native more-info dialog,
// never dispatch other actions or perform service calls. No DOM or HA API here.
const OBJECT = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const ENTITY_ID = /^[a-z_][a-z0-9_]*\.[a-z0-9_]+$/;
const owns = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const SUPPORTED_GROUPS = new Set(['heat_source', 'heating_circuit', 'hot_water', 'heater']);
const validEntity = id => typeof id === 'string' && ENTITY_ID.test(id);

// Prefer explicit target, do NOT infer from an unrelated measurement.
// Only consider a visible card group; no "tap" on preview/initial render.
export function detailAction(config, model, group, states) {
  if (!SUPPORTED_GROUPS.has(group) || !OBJECT(model?.groups) ||
      !owns(model.groups, group) || !OBJECT(states)) return null;
  const section = config?.[group];
  const action = section?.tap_action;
  if (!OBJECT(action) || action.action !== 'more-info' ||
      !validEntity(action.entity) || !owns(states, action.entity)) return null;
  const info = states[action.entity];
  if (!OBJECT(info) || typeof info.state !== 'string' ||
      ['unknown', 'unavailable', ''].includes(info.state)) return null;
  // A newly constructed allowlisted object; never forward user-supplied action data.
  return { action: 'more-info', entity: action.entity };
}

export function openNativeDetail({ config, model, group, states, interaction, preview, dispatcher }) {
  // Caller must invoke only from a chip/tile's actual click/keyboard handler.
  if (preview === true || !['click', 'keyboard'].includes(interaction) ||
      typeof dispatcher !== 'function') return false;
  const action = detailAction(config, model, group, states);
  if (action === null) return false;
  dispatcher(action); // Later: WD.doAction(element, hass, action, null)
  return true; // means dispatch requested, not proof HA rendered or a setting changed
}
