'use server';

import { neon } from '@neondatabase/serverless';
import { revalidatePath } from 'next/cache';

// Initialize the DB connection
const sql = neon(process.env.DATABASE_URL!);

export interface LinkData {
  id: number;
  slug: string;
  url: string;
  visits: number;
  created_at: string;
}

// 1. Fetch all links for the dashboard
export async function getLinks() {
  try {
    const data = await sql`SELECT * FROM links ORDER BY created_at DESC`;
    return { success: true, data: data as LinkData[] };
  } catch (error) {
    console.error('Database Error:', error);
    return { success: false, data: [] };
  }
}

// 2. Create a new short link
export async function createLink(formData: FormData) {
  const originalUrl = formData.get('url') as string;
  let slug = formData.get('slug') as string;

  // Basic validation
  if (!originalUrl || !slug) return { error: 'Missing fields' };
  
  // Clean the slug (remove spaces, special chars)
  slug = slug.trim().replace(/[^a-zA-Z0-9-_]/g, '-');

  try {
    await sql`
      INSERT INTO links (slug, url) 
      VALUES (${slug}, ${originalUrl})
    `;
    revalidatePath('/'); // Refresh the dashboard instantly
    return { success: true };
  } catch (error: any) {
    if (error.code === '23505') { // Postgres code for Unique Violation
      return { error: 'This short name (slug) is already taken.' };
    }
    return { error: 'Database error occurred.' };
  }
}

// 3. Delete a link
export async function deleteLink(id: number) {
  try {
    await sql`DELETE FROM links WHERE id = ${id}`;
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    return { error: 'Failed to delete' };
  }
}

// 4. Update a link
export async function updateLink(id: number, newUrl: string, newSlug: string) {
    try {
        await sql`
            UPDATE links 
            SET url = ${newUrl}, slug = ${newSlug} 
            WHERE id = ${id}
        `;
        revalidatePath('/');
        return { success: true };
    } catch (error) {
        return { error: 'Failed to update' };
    }
}
