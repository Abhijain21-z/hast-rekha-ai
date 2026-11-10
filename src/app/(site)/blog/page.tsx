import type { Metadata } from "next";
import BlogList from "@/components/blog/BlogList";
import { BLOGS } from "@/lib/blogs";

export const metadata: Metadata = {
  title: "Blog — हस्तरेखा ज्ञान, रत्न, राशि और उपाय | Hastrekha AI",
  description: `हस्तरेखा, नवग्रह, रत्न, उपाय, राशि और नक्षत्र पर ${BLOGS.length} विस्तृत लेख — हिंदी और English में, शुरुआती से एडवांस।`,
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
  return <BlogList />;
}
