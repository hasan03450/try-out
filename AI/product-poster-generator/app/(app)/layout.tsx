import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { Sidebar } from '@/components/sidebar';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect('/login');

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar user={session.user} />
      <main
        style={{ flex: 1, overflowY: 'auto', paddingBottom: '4rem' }}
        className="pb-16 md:pb-0"
      >
        {children}
      </main>
    </div>
  );
}
