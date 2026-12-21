import type { ReactNode } from "react";
import type { PageBlock } from "@/db/schema";
import { getBlockImages } from "@/lib/blocks/images";
import { collectMediaIds } from "@/lib/blocks/media-ids";
import { blockDefinitions, isBlockType } from "@/lib/blocks/registry";
import { AboutBlock } from "./about-block";
import { FeatureStripBlock } from "./feature-strip-block";
import { HeroBlock } from "./hero-block";
import { QuickContactRowBlock } from "./quick-contact-row-block";
import { RichTextBlock } from "./rich-text-block";
import type { BlockImages } from "./types";
import { ClassesBlock } from "./classes-block";
import { CtaBannerBlock } from "./cta-banner-block";
import { FacilitiesBlock } from "./facilities-block";
import { GalleryStripBlock } from "./gallery-strip-block";
import { TestimonialsBlock } from "./testimonials-block";
import { FounderStoryBlock } from "./founder-story-block";
import { LeadershipBlock } from "./leadership-block";
import { SchoolOverviewBlock } from "./school-overview-block";
import { CourseDetailsBlock } from "./course-details-block";
import { FeeStructureBlock } from "./fee-structure-block";
import { PhotoSliderBlock } from "./photo-slider-block";
import { SyllabusBlock } from "./syllabus-block";
import { FacilitiesDetailBlock } from "./facilities-detail-block";
import { AdmissionFormBlock } from "./admission-form-block";
import { ContactSectionBlock } from "./contact-section-block";
import { GalleryAlbumsBlock } from "./gallery-albums-block";
import { FaqBlock } from "./faq-block";
import { NoticesBlock } from "./notices-block";
import { AnswerSectionBlock } from "./answer-section-block";
import { EventsBlock } from "./events-block";

function renderBlock(block: PageBlock, images: BlockImages, afterHero: boolean): ReactNode {
  if (!isBlockType(block.type)) return null;

  switch (block.type) {
    case "hero": {
      const parsed = blockDefinitions.hero.schema.safeParse(block.data);
      return parsed.success ? (
        <HeroBlock key={block.id} data={parsed.data} images={images} />
      ) : null;
    }
    case "featureStrip": {
      const parsed = blockDefinitions.featureStrip.schema.safeParse(block.data);
      return parsed.success ? (
        <FeatureStripBlock key={block.id} data={parsed.data} overlap={afterHero} />
      ) : null;
    }
    case "about": {
      const parsed = blockDefinitions.about.schema.safeParse(block.data);
      return parsed.success ? (
        <AboutBlock key={block.id} data={parsed.data} images={images} />
      ) : null;
    }
    case "facilitiesGrid": {
      const parsed = blockDefinitions.facilitiesGrid.schema.safeParse(block.data);
      return parsed.success ? <FacilitiesBlock key={block.id} data={parsed.data} /> : null;
    }
    case "classesShowcase": {
      const parsed = blockDefinitions.classesShowcase.schema.safeParse(block.data);
      return parsed.success ? <ClassesBlock key={block.id} data={parsed.data} /> : null;
    }
    case "ctaBanner": {
      const parsed = blockDefinitions.ctaBanner.schema.safeParse(block.data);
      return parsed.success ? (
        <CtaBannerBlock key={block.id} data={parsed.data} images={images} />
      ) : null;
    }
    case "galleryStrip": {
      const parsed = blockDefinitions.galleryStrip.schema.safeParse(block.data);
      return parsed.success ? (
        <GalleryStripBlock key={block.id} data={parsed.data} images={images} />
      ) : null;
    }
    case "testimonialsSlider": {
      const parsed = blockDefinitions.testimonialsSlider.schema.safeParse(block.data);
      return parsed.success ? <TestimonialsBlock key={block.id} data={parsed.data} /> : null;
    }
    case "founderStory": {
      const parsed = blockDefinitions.founderStory.schema.safeParse(block.data);
      return parsed.success ? (
        <FounderStoryBlock key={block.id} data={parsed.data} images={images} />
      ) : null;
    }
    case "schoolOverview": {
      const parsed = blockDefinitions.schoolOverview.schema.safeParse(block.data);
      return parsed.success ? <SchoolOverviewBlock key={block.id} data={parsed.data} /> : null;
    }
    case "leadershipTeam": {
      const parsed = blockDefinitions.leadershipTeam.schema.safeParse(block.data);
      return parsed.success ? <LeadershipBlock key={block.id} data={parsed.data} /> : null;
    }
    case "photoSlider": {
      const parsed = blockDefinitions.photoSlider.schema.safeParse(block.data);
      return parsed.success ? (
        <PhotoSliderBlock key={block.id} data={parsed.data} images={images} />
      ) : null;
    }
    case "courseDetails": {
      const parsed = blockDefinitions.courseDetails.schema.safeParse(block.data);
      return parsed.success ? <CourseDetailsBlock key={block.id} data={parsed.data} /> : null;
    }
    case "feeStructure": {
      const parsed = blockDefinitions.feeStructure.schema.safeParse(block.data);
      return parsed.success ? <FeeStructureBlock key={block.id} data={parsed.data} /> : null;
    }
    case "syllabusAccordion": {
      const parsed = blockDefinitions.syllabusAccordion.schema.safeParse(block.data);
      return parsed.success ? <SyllabusBlock key={block.id} data={parsed.data} /> : null;
    }
    case "facilitiesDetail": {
      const parsed = blockDefinitions.facilitiesDetail.schema.safeParse(block.data);
      return parsed.success ? <FacilitiesDetailBlock key={block.id} data={parsed.data} /> : null;
    }
    case "admissionForm": {
      const parsed = blockDefinitions.admissionForm.schema.safeParse(block.data);
      return parsed.success ? <AdmissionFormBlock key={block.id} data={parsed.data} /> : null;
    }
    case "contactSection": {
      const parsed = blockDefinitions.contactSection.schema.safeParse(block.data);
      return parsed.success ? <ContactSectionBlock key={block.id} data={parsed.data} /> : null;
    }
    case "galleryAlbums": {
      const parsed = blockDefinitions.galleryAlbums.schema.safeParse(block.data);
      return parsed.success ? <GalleryAlbumsBlock key={block.id} data={parsed.data} /> : null;
    }
    case "noticesList": {
      const parsed = blockDefinitions.noticesList.schema.safeParse(block.data);
      return parsed.success ? <NoticesBlock key={block.id} data={parsed.data} /> : null;
    }
    case "faqSection": {
      const parsed = blockDefinitions.faqSection.schema.safeParse(block.data);
      return parsed.success ? <FaqBlock key={block.id} data={parsed.data} /> : null;
    }
    case "answerSection": {
      const parsed = blockDefinitions.answerSection.schema.safeParse(block.data);
      return parsed.success ? <AnswerSectionBlock key={block.id} data={parsed.data} /> : null;
    }
    case "eventsList": {
      const parsed = blockDefinitions.eventsList.schema.safeParse(block.data);
      return parsed.success ? <EventsBlock key={block.id} data={parsed.data} /> : null;
    }
    case "richText": {
      const parsed = blockDefinitions.richText.schema.safeParse(block.data);
      return parsed.success ? <RichTextBlock key={block.id} data={parsed.data} /> : null;
    }
    case "quickContactRow": {
      const parsed = blockDefinitions.quickContactRow.schema.safeParse(block.data);
      return parsed.success ? <QuickContactRowBlock key={block.id} data={parsed.data} /> : null;
    }
  }
}

export async function RenderBlocks({ blocks }: { blocks: PageBlock[] }) {
  const visible = blocks.filter((block) => block.visible);
  const images = await getBlockImages(collectMediaIds(visible));

  return (
    <>
      {visible.map((block, index) => {
        const afterHero = visible[index - 1]?.type === "hero";
        const element = renderBlock(block, images, afterHero);
        if (element === null)
          console.warn(`Skipped section ${block.id} (${block.type}): invalid or unknown`);
        return element;
      })}
    </>
  );
}
