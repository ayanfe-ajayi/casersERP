import { supabase } from './supabase';

export async function logActivity(userId, action, entity, entityId) {
  if (!userId) return;
  await supabase.from('activity_logs').insert({
    user_id: userId,
    action,
    entity,
    entity_id: entityId,
    timestamp: new Date().toISOString(),
  });
}
