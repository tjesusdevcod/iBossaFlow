"use client";
import { supabaseEnv } from "../supabase/env";
import { demoSeed } from "./demoSeed";
import { createMemoryRepo, localStorageStorage } from "./memoryRepo";
import type { Repo } from "./repo";
import { createSupabaseRepo } from "./supabaseRepo";

let repo: Repo | null = null;

export function getRepo(): Repo {
  repo ??= supabaseEnv() === null ? createMemoryRepo(localStorageStorage("ibossaflow-demo-v1"), demoSeed) : createSupabaseRepo();
  return repo;
}
