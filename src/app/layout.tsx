import ThemeRegistry from './components/ThemeRegistry';
import { Layout } from './components/AppLayout';
import { DataProvider, NotificationProvider } from './contexts';

export const metadata = {
  title: 'MDX Dashboard',
  description: 'A dashboard created with Next.js and MDX',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <ThemeRegistry>
          <DataProvider>
            <NotificationProvider>
              <Layout>{children}</Layout>
            </NotificationProvider>
          </DataProvider>
        </ThemeRegistry>
      </body>
    </html>
  );
}
