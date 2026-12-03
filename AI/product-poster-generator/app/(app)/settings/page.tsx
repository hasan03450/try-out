import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { SettingsForm } from '@/components/settings-form';

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect('/login');

  const settings = await prisma.settings.findUnique({
    where: { userId: session.user.id },
  });

  return (
    <SettingsForm
      user={session.user}
      initialSettings={{
        hasApiKey: !!settings?.geminiApiKey,
        defaultLanguage: settings?.defaultLanguage ?? 'Dutch',
        defaultStyle: settings?.defaultStyle ?? 'modern minimalist with bold typography',
        defaultExtraPrompt: settings?.defaultExtraPrompt ?? '',
      }}
    />
  );
}
