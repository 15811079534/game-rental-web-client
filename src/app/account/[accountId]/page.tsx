import { redirect } from 'next/navigation';

type AccountAliasPageProps = {
    params: {
        accountId: string;
    };
};

export default function AccountAliasPage({ params }: AccountAliasPageProps) {
    redirect(`/accounts/${params.accountId}`);
}
