import React from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';

const BlogPage = () => {
    // Sample blog posts
    const blogPosts = [
        {
            id: 1,
            title: 'Top 10 Best Anime Streaming Sites in 2025',
            date: 'May 30, 2025',
            excerpt: 'Discover the best places to watch anime online for free and legally. Compare features, content, and user experience.',
            slug: 'top-10-anime-streaming-sites-2025',
            image: '/placeholder.jpg',
        },
        {
            id: 2,
            title: 'How to Watch Anime Without Ads',
            date: 'May 28, 2025',
            excerpt: 'Learn tips and tricks to enjoy anime without annoying ads and pop-ups.',
            slug: 'how-to-watch-anime-without-ads',
            image: '/placeholder.jpg',
        },
        {
            id: 3,
            title: 'Latest Anime Releases and Where to Watch Them',
            date: 'May 25, 2025',
            excerpt: 'Stay updated with the newest anime episodes and series. Find out where to stream them.',
            slug: 'latest-anime-releases',
            image: '/placeholder.jpg',
        },
        {
            id: 4,
            title: 'Anime Genres Explained: What to Watch Next',
            date: 'May 22, 2025',
            excerpt: 'Explore popular anime genres and find recommendations based on your taste.',
            slug: 'anime-genres-explained',
            image: '/placeholder.jpg',
        },
        {
            id: 5,
            title: 'Best Anime Movies of All Time',
            date: 'May 20, 2025',
            excerpt: 'Check out our curated list of the best anime movies you must watch.',
            slug: 'best-anime-movies',
            image: '/placeholder.jpg',
        },
        {
            id: 6,
            title: 'How to Support Anime Creators',
            date: 'May 18, 2025',
            excerpt: 'Learn how you can support your favorite anime studios and creators.',
            slug: 'how-to-support-anime-creators',
            image: '/placeholder.jpg',
        },
    ];

    // Sample FAQ
    const faqData = [
        {
            question: 'How often is the blog updated?',
            answer: 'We update our blog weekly with new anime news, guides, and recommendations.'
        },
        {
            question: 'Can I suggest a topic for the blog?',
            answer: 'Yes! Feel free to contact us with your suggestions via our Telegram group or contact page.'
        },
    ];

    return (
        <div className="flex min-h-screen flex-col font-sans">
            {/* ✅ Telegram Banner */}
            <div className="bg-blue-600 text-white text-center py-3 px-4">
                <a
                    href="https://t.me/Animehubinsider"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold hover:underline"
                >
                    📢 Join our official Telegram group for updates!
                </a>
            </div>

            {/* ✅ SEO Helmet */}
            <Helmet>
                <title>Anime Blog | AnimeHubInsider</title>
                <meta name="description" content="Read the latest anime news, reviews, and guides on AnimeHubInsider. Stay updated with the best anime streaming tips and recommendations." />
                <meta property="og:title" content="Anime Blog | AnimeHubInsider" />
                <meta property="og:description" content="Explore the latest anime news, reviews, and streaming guides on AnimeHubInsider." />
                <meta property="og:image" content="/blog-placeholder.jpg" />
                <meta name="keywords" content="anime blog, anime news, anime reviews, anime streaming, watch anime online, animehubinsider" />
            </Helmet>

            <main className="flex-1 container mx-auto px-4 py-8">
                {/* Hero Section */}
                <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="mb-12"
                >
                    <div className="relative rounded-lg overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/30 z-10" />
                        <img
                            src="/placeholder.jpg?height=500&width=1200&text=Anime%20Blog"
                            alt="Anime Blog"
                            className="w-full h-[500px] object-cover"
                        />
                        <div className="absolute inset-0 z-20 flex flex-col justify-end p-8">
                            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Anime Blog</h1>
                            <p className="text-xl text-white/90 mb-6 max-w-2xl">
                                Stay updated with the latest anime news, reviews, and streaming guides.
                            </p>
                        </div>
                    </div>
                </motion.section>

                {/* Blog Posts Section */}
                <section className="mb-12">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-3xl font-bold">Latest Posts</h2>
                        {/* Optional: Add a "View All" button if you have pagination */}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {blogPosts.map((post) => (
                            <motion.div
                                key={post.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.3 }}
                                className="bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-shadow"
                            >
                                <img
                                    src={post.image}
                                    alt={post.title}
                                    className="w-full h-48 object-cover"
                                />
                                <div className="p-6">
                                    <h3 className="text-xl font-bold mb-2 text-gray-900 dark:text-white">
                                        <a href={`/blog/${post.slug}`}>{post.title}</a>
                                    </h3>
                                    <p className="text-gray-600 dark:text-gray-300 text-sm mb-2">{post.date}</p>
                                    <p className="text-gray-700 dark:text-gray-300 mb-4">{post.excerpt}</p>
                                    <a
                                        href={`/blog/${post.slug}`}
                                        className="inline-block font-medium text-blue-600 dark:text-blue-400 hover:underline"
                                    >
                                        Read More →
                                    </a>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </section>

                {/* FAQ Section */}
                <section className="mt-16 mb-12">
                    <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-gray-100">
                        Frequently Asked Questions (FAQ)
                    </h2>
                    <div className="space-y-4 max-w-4xl mx-auto">
                        {faqData.map(({ question, answer }, index) => (
                            <details
                                key={index}
                                className="border border-gray-300 dark:border-gray-700 rounded-md p-4 bg-gray-50 dark:bg-gray-900"
                                open={index === 0}
                            >
                                <summary className="cursor-pointer text-lg font-semibold text-gray-900 dark:text-gray-100">
                                    {question}
                                </summary>
                                <p className="mt-2 text-gray-700 dark:text-gray-300">{answer}</p>
                            </details>
                        ))}
                    </div>
                </section>
            </main>
        </div>
    );
};

export default BlogPage;
