import type { Metadata } from "next";
import BlogIndexClient, { BlogCardData } from "@/components/BlogIndexClient";
import { formatBlogDate, getAllPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: {
    absolute: "Tensile Roofing and Car Parking Guides | CINORS Blog",
  },
  description:
    "Practical guides on tensile roofing, car parking sheds, wind-load design and steel structures in Chennai and Tamil Nadu, from CINORS structural engineers.",
  alternates: {
    canonical: "https://www.cinors.in/blog/",
  },
  openGraph: {
    title: "Tensile Roofing and Car Parking Guides | CINORS Blog",
    description:
      "Practical guides on tensile roofing, car parking sheds, wind-load design and steel structures in Chennai and Tamil Nadu, from CINORS structural engineers.",
    url: "https://www.cinors.in/blog/",
    type: "website",
    siteName: "CINORS",
    locale: "en_IN",
    images: [
      {
        url: "https://www.cinors.in/images/catenary-car-parking-front.jpg",
        alt: "Tensile roofing and car parking guides from CINORS",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tensile Roofing and Car Parking Guides | CINORS Blog",
    description:
      "Practical guides on tensile roofing, car parking sheds, wind-load design and steel structures in Chennai and Tamil Nadu, from CINORS structural engineers.",
    images: ["https://www.cinors.in/images/catenary-car-parking-front.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function BlogIndexPage() {
  const posts: BlogCardData[] = getAllPosts().map((post) => ({
    slug: post.slug,
    title: post.title,
    description: post.description,
    category: post.category,
    heroImage: post.heroImage,
    heroAlt: post.heroAlt,
    heroWidth: post.heroWidth,
    heroHeight: post.heroHeight,
    date: post.date,
    formattedDate: formatBlogDate(post.date),
    readTime: post.readTime,
  }));

  return <BlogIndexClient posts={posts} />;
}
