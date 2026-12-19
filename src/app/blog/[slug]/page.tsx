import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogPostClient from "@/components/BlogPostClient";
import type { BlogCardData } from "@/components/BlogIndexClient";
import {
  formatBlogDate,
  getAllPosts,
  getPostBySlug,
  getRelatedPosts,
  parseMarkdownBlocks,
  splitBlocksForCtas,
} from "@/lib/blog";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    return {};
  }

  const canonicalUrl = `https://www.cinors.in/blog/${post.slug}/`;
  const absoluteHeroImage = `https://www.cinors.in${post.heroImage}`;

  return {
    title: {
      absolute: post.seoTitle,
    },
    description: post.description,
    keywords: post.keyword ? [post.keyword] : undefined,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: post.title,
      description: post.description,
      url: canonicalUrl,
      siteName: "CINORS",
      locale: "en_IN",
      type: "article",
      publishedTime: post.date,
      modifiedTime: post.updated,
      images: [
        {
          url: absoluteHeroImage,
          width: post.heroWidth,
          height: post.heroHeight,
          alt: post.heroAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: [absoluteHeroImage],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const canonicalUrl = `https://www.cinors.in/blog/${post.slug}/`;
  const absoluteHeroImage = `https://www.cinors.in${post.heroImage}`;
  const blocks = parseMarkdownBlocks(post.content);
  const { beforeFirstCta, betweenCtas, afterSecondCta } = splitBlocksForCtas(blocks);

  const relatedPosts: BlogCardData[] = getRelatedPosts(post.related).map((rel) => ({
    slug: rel.slug,
    title: rel.title,
    description: rel.description,
    category: rel.category,
    heroImage: rel.heroImage,
    heroAlt: rel.heroAlt,
    heroWidth: rel.heroWidth,
    heroHeight: rel.heroHeight,
    date: rel.date,
    formattedDate: formatBlogDate(rel.date),
    readTime: rel.readTime,
  }));

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    image: absoluteHeroImage,
    datePublished: post.date,
    dateModified: post.updated,
    author: {
      "@type": "Organization",
      name: "CINORS",
      url: "https://www.cinors.in/",
    },
    publisher: {
      "@type": "Organization",
      name: "CINORS",
      logo: {
        "@type": "ImageObject",
        url: "https://www.cinors.in/images/cinors-logo.png",
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://www.cinors.in/",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Blog",
        item: "https://www.cinors.in/blog/",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: post.title,
        item: canonicalUrl,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <BlogPostClient
        post={{
          slug: post.slug,
          title: post.title,
          description: post.description,
          date: post.date,
          formattedDate: formatBlogDate(post.date),
          category: post.category,
          heroImage: post.heroImage,
          heroAlt: post.heroAlt,
          heroWidth: post.heroWidth,
          heroHeight: post.heroHeight,
          readTime: post.readTime,
          whatsappText: post.whatsappText,
          faq: post.faq,
        }}
        canonicalUrl={canonicalUrl}
        beforeFirstCta={beforeFirstCta}
        betweenCtas={betweenCtas}
        afterSecondCta={afterSecondCta}
        relatedPosts={relatedPosts}
      />
    </>
  );
}
