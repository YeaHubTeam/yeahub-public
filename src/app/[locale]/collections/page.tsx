import { redirect } from 'next/navigation';

interface PageProps {
	params: Promise<{ locale: string }>;
}

const CollectionsRedirectPage = async ({ params }: PageProps) => {
	const { locale } = await params;
	redirect(`/${locale}/collections/react-frontend-developer`);
};
export default CollectionsRedirectPage;
