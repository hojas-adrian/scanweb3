import { createClient } from "../deps.ts";
import { SUPABASE_KEY, SUPABASE_URL } from "../helpers/constants.ts";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

/**
 * Obtener todos los registros de una tabla
 */
export const readAll = async (
  table: string,
  orderBy?: { column: string; ascending?: boolean },
) => {
  let query = supabase.from(table).select("*");

  if (orderBy) {
    query = query.order(orderBy.column, {
      ascending: orderBy.ascending ?? true,
    });
  }

  const { data, error } = await query;

  if (error) {
    console.error(`[DB] Error reading from ${table}:`, error);
    throw error;
  }

  return data || [];
};

/**
 * Obtener un registro
 */
export const readOne = async (table: string, value: string, filter = "id") => {
  const { data, error } = await supabase
    .from(table)
    .select("*")
    .eq(filter, value)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      return null; // No encontrado
    }
    console.error(`[DB] Error reading from ${table}:`, error);
    throw error;
  }

  return data;
};

/**
 * Crear un nuevo registro
 */
export const create = async (table: string, data: Record<string, unknown>) => {
  const { data: result, error } = await supabase
    .from(table)
    .insert([data])
    .select();

  if (error) {
    console.error(`[DB] Error creating in ${table}:`, error);
    throw error;
  }

  console.log(`[DB] Record created in ${table}`);
  return result?.[0];
};

/**
 * Actualizar un registro
 */
export const update = async (
  table: string,
  id: number,
  updates: Record<string, unknown>,
) => {
  const { data, error } = await supabase
    .from(table)
    .update(updates)
    .eq("id", id)
    .select();

  if (error) {
    console.error(`[DB] Error updating in ${table}:`, error);
    throw error;
  }

  console.log(`[DB] Record updated in ${table}`);
  return data?.[0];
};

/**
 * Eliminar un registro
 */
export const remove = async (table: string, id: string) => {
  const { error } = await supabase.from(table).delete().eq("id", id);

  if (error) {
    console.error(`[DB] Error deleting from ${table}:`, error);
    throw error;
  }

  console.log(`[DB] Record deleted from ${table}`);
};

/**
 * Query con filtros personalizados
 */
export const query = async (
  table: string,
  filters?: Array<{
    column: string;
    operator: "eq" | "gt" | "lt" | "gte" | "lte";
    value: unknown;
  }>,
  orderBy?: { column: string; ascending?: boolean },
) => {
  let q = supabase.from(table).select("*");

  if (filters) {
    for (const filter of filters) {
      switch (filter.operator) {
        case "eq":
          q = q.eq(filter.column, filter.value);
          break;
        case "gt":
          q = q.gt(filter.column, filter.value);
          break;
        case "lt":
          q = q.lt(filter.column, filter.value);
          break;
        case "gte":
          q = q.gte(filter.column, filter.value);
          break;
        case "lte":
          q = q.lte(filter.column, filter.value);
          break;
      }
    }
  }

  if (orderBy) {
    q = q.order(orderBy.column, { ascending: orderBy.ascending ?? true });
  }

  const { data, error } = await q;

  if (error) {
    console.error(`[DB] Error querying ${table}:`, error);
    throw error;
  }

  return data || [];
};

/**
 * Contar registros en una tabla
 */
export const count = async (
  table: string,
  filters?: Array<{
    column: string;
    operator: "eq" | "gt" | "lt";
    value: unknown;
  }>,
) => {
  let q = supabase.from(table).select("*", { count: "exact", head: true });

  if (filters) {
    for (const filter of filters) {
      if (filter.operator === "eq") {
        q = q.eq(filter.column, filter.value);
      }
    }
  }

  const { count: total, error } = await q;

  if (error) {
    console.error(`[DB] Error counting in ${table}:`, error);
    throw error;
  }

  return total || 0;
};

/**
 * Crear o ignorar si ya existe (on conflict)
 * `conflictKey` es el nombre de la columna que tiene constraint UNIQUE (ej: 'address')
 */
export const upsert = async (
  table: string,
  data: Record<string, unknown>,
  conflictKey?: string,
) => {
  if (conflictKey) {
    const { data: result, error } = await supabase
      .from(table)
      .upsert([data], { onConflict: conflictKey })
      .select();

    if (error) {
      console.error(`[DB] Error upserting in ${table}:`, error);
      throw error;
    }

    return result?.[0];
  }

  return await create(table, data);
};
