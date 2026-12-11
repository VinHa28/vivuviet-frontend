"use client";

import { useState } from "react";
import HeroBanner from "@/components/destination/HeroBanner";
import Gallery from "@/components/destination/Gallery";
import TabNavigation from "@/components/destination/TabNavigation";
import Post from "@/components/destination/Post";

/**
 * Banner + tab bài viết + nội dung + gallery của bài đang chọn.
 * Không có bài thì chỉ hiện banner dự phòng (`fallbackBanner`).
 */
export default function PostTabs({ posts = [], fallbackBanner }) {
  const tabs = posts.map((p) => ({ ...p, id: p._id || p.id }));
  const [currentId, setCurrentId] = useState(tabs[0]?.id);
  const current = tabs.find((p) => p.id === currentId) || tabs[0];

  if (!current) {
    return fallbackBanner ? <HeroBanner {...fallbackBanner} /> : null;
  }

  return (
    <>
      <HeroBanner
        image={current.banner?.image || fallbackBanner?.image}
        alt={current.banner?.alt || fallbackBanner?.alt}
        title={current.banner?.title || fallbackBanner?.title}
      />

      {tabs.length > 1 && (
        <TabNavigation posts={tabs} currentPost={current} onTabChange={setCurrentId} />
      )}

      <div>
        <Post postContent={current.content} />
        <Gallery images={current.gallery} />
      </div>
    </>
  );
}
