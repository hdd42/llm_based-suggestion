/**
 * Home page - Redirects to Movies page
 */

import { redirect } from 'next/navigation';

export default function Home() {
  redirect('/movies');
}
