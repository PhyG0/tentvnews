import { Helmet } from 'react-helmet-async';
import { Mail } from 'lucide-react';
import { APP_DEVELOPER, CONTACT_EMAIL } from '../utils/contact';

const ContactPage = () => (
    <div className="min-h-screen bg-gray-50 py-12">
        <Helmet>
            <title>Contact us - 10TV News</title>
            <meta name="description" content="How to contact 10TV News, the publisher and the editor." />
        </Helmet>

        <div className="container mx-auto px-4 max-w-3xl">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Contact us</h1>
            <p className="text-xl text-gray-600 mb-8 font-telugu">మమ్మల్ని సంప్రదించండి</p>

            <section className="bg-white rounded-xl shadow-sm p-8 mb-6">
                <h2 className="text-xl font-bold text-gray-900 mb-2">Email</h2>
                <p className="text-gray-600 mb-4">
                    For news tips, questions, complaints, or help with the 10TV News website or app, write to us:
                </p>
                <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="inline-flex items-center gap-2 text-lg font-semibold text-primary-600 hover:underline break-all"
                >
                    <Mail size={20} className="shrink-0" />
                    {CONTACT_EMAIL}
                </a>
            </section>

            <section className="bg-white rounded-xl shadow-sm p-8 mb-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Publisher</h2>
                <dl className="space-y-3 text-gray-700">
                    <div><dt className="text-sm text-gray-500">Published by</dt><dd>10TV News</dd></div>
                    <div><dt className="text-sm text-gray-500">Founder &amp; CEO</dt><dd>Siva Sankar Chalavadi</dd></div>
                    <div><dt className="text-sm text-gray-500">Editor</dt><dd>Siva Subramanyam CH</dd></div>
                    <div><dt className="text-sm text-gray-500">App developer</dt><dd>{APP_DEVELOPER}</dd></div>
                </dl>
            </section>

            <section className="bg-white rounded-xl shadow-sm p-8">
                <h2 className="text-xl font-bold text-gray-900 mb-2">Corrections</h2>
                <p className="text-gray-600">
                    Found a mistake in a story? Email us the story's headline or link and tell us what is wrong.
                </p>
            </section>
        </div>
    </div>
);

export default ContactPage;
