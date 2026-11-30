import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  // Payload's tables live in their own schema, which Supabase's Data API doesn't expose. Drizzle
  // doesn't create it, so a fresh database needs it first (as sila-web's first migration does).
  await db.execute(sql`CREATE SCHEMA IF NOT EXISTS "payload";`)
  await db.execute(sql`
   CREATE TYPE "payload"."_locales" AS ENUM('en');
  CREATE TYPE "payload"."enum_pages_blocks_hero_field_pattern" AS ENUM('0', '1', '2', '3');
  CREATE TYPE "payload"."enum_pages_blocks_hero_field_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum_pages_blocks_hero_field_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_hero_field_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_hero_field_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_hero_field_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum_pages_blocks_hero_field_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_split_images_pattern" AS ENUM('0', '1', '2', '3');
  CREATE TYPE "payload"."enum_pages_blocks_split_header_layout" AS ENUM('split', 'stacked', 'wide', 'caption', 'none');
  CREATE TYPE "payload"."enum_pages_blocks_split_header_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum_pages_blocks_split_header_cta_style" AS ENUM('ink', 'light', 'ghost', 'arrow');
  CREATE TYPE "payload"."enum_pages_blocks_split_pictures" AS ENUM('none', 'pair', 'strip');
  CREATE TYPE "payload"."enum_pages_blocks_split_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum_pages_blocks_split_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_split_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_split_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_split_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum_pages_blocks_split_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_intro_extra" AS ENUM('none', 'figures');
  CREATE TYPE "payload"."enum_pages_blocks_intro_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum_pages_blocks_intro_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_intro_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_intro_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_intro_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum_pages_blocks_intro_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_tile_image_edge" AS ENUM('r', 'l', 'b');
  CREATE TYPE "payload"."enum_pages_blocks_tile_image_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum_pages_blocks_tile_image_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_tile_image_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_tile_image_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_tile_image_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum_pages_blocks_tile_image_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_pictures_images_pattern" AS ENUM('0', '1', '2', '3');
  CREATE TYPE "payload"."enum_pages_blocks_pictures_pictures" AS ENUM('pair', 'strip');
  CREATE TYPE "payload"."enum_pages_blocks_pictures_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum_pages_blocks_pictures_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_pictures_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_pictures_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_pictures_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum_pages_blocks_pictures_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_rich_text_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum_pages_blocks_rich_text_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_rich_text_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_rich_text_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_rich_text_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum_pages_blocks_rich_text_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_stat_groups_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum_pages_blocks_stat_groups_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_stat_groups_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_stat_groups_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_stat_groups_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum_pages_blocks_stat_groups_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_figure_grid_header_layout" AS ENUM('split', 'stacked', 'wide', 'caption', 'none');
  CREATE TYPE "payload"."enum_pages_blocks_figure_grid_header_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum_pages_blocks_figure_grid_header_cta_style" AS ENUM('ink', 'light', 'ghost', 'arrow');
  CREATE TYPE "payload"."enum_pages_blocks_figure_grid_size" AS ENUM('f120', 'f104', 'f96', 'f64');
  CREATE TYPE "payload"."enum_pages_blocks_figure_grid_pattern" AS ENUM('none', '0', '1', '2', '3');
  CREATE TYPE "payload"."enum_pages_blocks_figure_grid_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum_pages_blocks_figure_grid_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_figure_grid_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_figure_grid_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_figure_grid_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum_pages_blocks_figure_grid_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_numbered_list_header_layout" AS ENUM('split', 'stacked', 'wide', 'caption', 'none');
  CREATE TYPE "payload"."enum_pages_blocks_numbered_list_header_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum_pages_blocks_numbered_list_header_cta_style" AS ENUM('ink', 'light', 'ghost', 'arrow');
  CREATE TYPE "payload"."enum_pages_blocks_numbered_list_source" AS ENUM('manual', 'sectors', 'clients');
  CREATE TYPE "payload"."enum_pages_blocks_numbered_list_size" AS ENUM('b22', 't40');
  CREATE TYPE "payload"."enum_pages_blocks_numbered_list_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum_pages_blocks_numbered_list_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_numbered_list_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_numbered_list_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_numbered_list_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum_pages_blocks_numbered_list_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_row_list_header_layout" AS ENUM('split', 'stacked', 'wide', 'caption', 'none');
  CREATE TYPE "payload"."enum_pages_blocks_row_list_header_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum_pages_blocks_row_list_header_cta_style" AS ENUM('ink', 'light', 'ghost', 'arrow');
  CREATE TYPE "payload"."enum_pages_blocks_row_list_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum_pages_blocks_row_list_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_row_list_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_row_list_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_row_list_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum_pages_blocks_row_list_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_item_grid_items_pattern" AS ENUM('0', '1', '2', '3');
  CREATE TYPE "payload"."enum_pages_blocks_item_grid_header_layout" AS ENUM('split', 'stacked', 'wide', 'caption', 'none');
  CREATE TYPE "payload"."enum_pages_blocks_item_grid_header_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum_pages_blocks_item_grid_header_cta_style" AS ENUM('ink', 'light', 'ghost', 'arrow');
  CREATE TYPE "payload"."enum_pages_blocks_item_grid_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum_pages_blocks_item_grid_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_item_grid_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_item_grid_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_item_grid_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum_pages_blocks_item_grid_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_timeline_header_layout" AS ENUM('split', 'stacked', 'wide', 'caption', 'none');
  CREATE TYPE "payload"."enum_pages_blocks_timeline_header_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum_pages_blocks_timeline_header_cta_style" AS ENUM('ink', 'light', 'ghost', 'arrow');
  CREATE TYPE "payload"."enum_pages_blocks_timeline_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum_pages_blocks_timeline_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_timeline_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_timeline_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_timeline_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum_pages_blocks_timeline_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_leaders_slider_header_layout" AS ENUM('split', 'stacked', 'wide', 'caption', 'none');
  CREATE TYPE "payload"."enum_pages_blocks_leaders_slider_header_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum_pages_blocks_leaders_slider_header_cta_style" AS ENUM('ink', 'light', 'ghost', 'arrow');
  CREATE TYPE "payload"."enum_pages_blocks_leaders_slider_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum_pages_blocks_leaders_slider_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_leaders_slider_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_leaders_slider_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_leaders_slider_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum_pages_blocks_leaders_slider_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_insights_grid_header_layout" AS ENUM('split', 'stacked', 'wide', 'caption', 'none');
  CREATE TYPE "payload"."enum_pages_blocks_insights_grid_header_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum_pages_blocks_insights_grid_header_cta_style" AS ENUM('ink', 'light', 'ghost', 'arrow');
  CREATE TYPE "payload"."enum_pages_blocks_insights_grid_type" AS ENUM('all', 'article', 'case-study', 'press', 'report');
  CREATE TYPE "payload"."enum_pages_blocks_insights_grid_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum_pages_blocks_insights_grid_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_insights_grid_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_insights_grid_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_insights_grid_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum_pages_blocks_insights_grid_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_jobs_list_header_layout" AS ENUM('split', 'stacked', 'wide', 'caption', 'none');
  CREATE TYPE "payload"."enum_pages_blocks_jobs_list_header_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum_pages_blocks_jobs_list_header_cta_style" AS ENUM('ink', 'light', 'ghost', 'arrow');
  CREATE TYPE "payload"."enum_pages_blocks_jobs_list_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum_pages_blocks_jobs_list_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_jobs_list_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_jobs_list_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_jobs_list_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum_pages_blocks_jobs_list_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_downloads_list_header_layout" AS ENUM('split', 'stacked', 'wide', 'caption', 'none');
  CREATE TYPE "payload"."enum_pages_blocks_downloads_list_header_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum_pages_blocks_downloads_list_header_cta_style" AS ENUM('ink', 'light', 'ghost', 'arrow');
  CREATE TYPE "payload"."enum_pages_blocks_downloads_list_type" AS ENUM('all', 'brochure', 'report', 'credential');
  CREATE TYPE "payload"."enum_pages_blocks_downloads_list_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum_pages_blocks_downloads_list_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_downloads_list_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_downloads_list_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_downloads_list_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum_pages_blocks_downloads_list_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_cta_band_ctas_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum_pages_blocks_cta_band_ctas_cta_style" AS ENUM('ink', 'light', 'ghost', 'arrow');
  CREATE TYPE "payload"."enum_pages_blocks_cta_band_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum_pages_blocks_cta_band_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_cta_band_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_cta_band_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_cta_band_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum_pages_blocks_cta_band_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_enquiry_band_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum_pages_blocks_enquiry_band_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_enquiry_band_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_enquiry_band_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_enquiry_band_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum_pages_blocks_enquiry_band_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_contact_block_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum_pages_blocks_contact_block_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_contact_block_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_contact_block_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_contact_block_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum_pages_blocks_contact_block_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_careers_band_header_layout" AS ENUM('split', 'stacked', 'wide', 'caption', 'none');
  CREATE TYPE "payload"."enum_pages_blocks_careers_band_header_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum_pages_blocks_careers_band_header_cta_style" AS ENUM('ink', 'light', 'ghost', 'arrow');
  CREATE TYPE "payload"."enum_pages_blocks_careers_band_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum_pages_blocks_careers_band_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_careers_band_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_careers_band_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_careers_band_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum_pages_blocks_careers_band_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_careers_apply_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum_pages_blocks_careers_apply_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_careers_apply_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_careers_apply_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_careers_apply_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum_pages_blocks_careers_apply_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum_pages_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum_pages_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__pages_v_blocks_hero_field_pattern" AS ENUM('0', '1', '2', '3');
  CREATE TYPE "payload"."enum__pages_v_blocks_hero_field_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum__pages_v_blocks_hero_field_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_hero_field_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_hero_field_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_hero_field_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum__pages_v_blocks_hero_field_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_split_images_pattern" AS ENUM('0', '1', '2', '3');
  CREATE TYPE "payload"."enum__pages_v_blocks_split_header_layout" AS ENUM('split', 'stacked', 'wide', 'caption', 'none');
  CREATE TYPE "payload"."enum__pages_v_blocks_split_header_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum__pages_v_blocks_split_header_cta_style" AS ENUM('ink', 'light', 'ghost', 'arrow');
  CREATE TYPE "payload"."enum__pages_v_blocks_split_pictures" AS ENUM('none', 'pair', 'strip');
  CREATE TYPE "payload"."enum__pages_v_blocks_split_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum__pages_v_blocks_split_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_split_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_split_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_split_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum__pages_v_blocks_split_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_intro_extra" AS ENUM('none', 'figures');
  CREATE TYPE "payload"."enum__pages_v_blocks_intro_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum__pages_v_blocks_intro_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_intro_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_intro_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_intro_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum__pages_v_blocks_intro_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_tile_image_edge" AS ENUM('r', 'l', 'b');
  CREATE TYPE "payload"."enum__pages_v_blocks_tile_image_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum__pages_v_blocks_tile_image_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_tile_image_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_tile_image_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_tile_image_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum__pages_v_blocks_tile_image_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_pictures_images_pattern" AS ENUM('0', '1', '2', '3');
  CREATE TYPE "payload"."enum__pages_v_blocks_pictures_pictures" AS ENUM('pair', 'strip');
  CREATE TYPE "payload"."enum__pages_v_blocks_pictures_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum__pages_v_blocks_pictures_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_pictures_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_pictures_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_pictures_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum__pages_v_blocks_pictures_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_rich_text_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum__pages_v_blocks_rich_text_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_rich_text_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_rich_text_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_rich_text_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum__pages_v_blocks_rich_text_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_stat_groups_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum__pages_v_blocks_stat_groups_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_stat_groups_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_stat_groups_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_stat_groups_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum__pages_v_blocks_stat_groups_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_figure_grid_header_layout" AS ENUM('split', 'stacked', 'wide', 'caption', 'none');
  CREATE TYPE "payload"."enum__pages_v_blocks_figure_grid_header_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum__pages_v_blocks_figure_grid_header_cta_style" AS ENUM('ink', 'light', 'ghost', 'arrow');
  CREATE TYPE "payload"."enum__pages_v_blocks_figure_grid_size" AS ENUM('f120', 'f104', 'f96', 'f64');
  CREATE TYPE "payload"."enum__pages_v_blocks_figure_grid_pattern" AS ENUM('none', '0', '1', '2', '3');
  CREATE TYPE "payload"."enum__pages_v_blocks_figure_grid_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum__pages_v_blocks_figure_grid_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_figure_grid_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_figure_grid_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_figure_grid_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum__pages_v_blocks_figure_grid_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_numbered_list_header_layout" AS ENUM('split', 'stacked', 'wide', 'caption', 'none');
  CREATE TYPE "payload"."enum__pages_v_blocks_numbered_list_header_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum__pages_v_blocks_numbered_list_header_cta_style" AS ENUM('ink', 'light', 'ghost', 'arrow');
  CREATE TYPE "payload"."enum__pages_v_blocks_numbered_list_source" AS ENUM('manual', 'sectors', 'clients');
  CREATE TYPE "payload"."enum__pages_v_blocks_numbered_list_size" AS ENUM('b22', 't40');
  CREATE TYPE "payload"."enum__pages_v_blocks_numbered_list_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum__pages_v_blocks_numbered_list_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_numbered_list_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_numbered_list_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_numbered_list_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum__pages_v_blocks_numbered_list_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_row_list_header_layout" AS ENUM('split', 'stacked', 'wide', 'caption', 'none');
  CREATE TYPE "payload"."enum__pages_v_blocks_row_list_header_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum__pages_v_blocks_row_list_header_cta_style" AS ENUM('ink', 'light', 'ghost', 'arrow');
  CREATE TYPE "payload"."enum__pages_v_blocks_row_list_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum__pages_v_blocks_row_list_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_row_list_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_row_list_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_row_list_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum__pages_v_blocks_row_list_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_item_grid_items_pattern" AS ENUM('0', '1', '2', '3');
  CREATE TYPE "payload"."enum__pages_v_blocks_item_grid_header_layout" AS ENUM('split', 'stacked', 'wide', 'caption', 'none');
  CREATE TYPE "payload"."enum__pages_v_blocks_item_grid_header_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum__pages_v_blocks_item_grid_header_cta_style" AS ENUM('ink', 'light', 'ghost', 'arrow');
  CREATE TYPE "payload"."enum__pages_v_blocks_item_grid_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum__pages_v_blocks_item_grid_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_item_grid_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_item_grid_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_item_grid_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum__pages_v_blocks_item_grid_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_timeline_header_layout" AS ENUM('split', 'stacked', 'wide', 'caption', 'none');
  CREATE TYPE "payload"."enum__pages_v_blocks_timeline_header_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum__pages_v_blocks_timeline_header_cta_style" AS ENUM('ink', 'light', 'ghost', 'arrow');
  CREATE TYPE "payload"."enum__pages_v_blocks_timeline_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum__pages_v_blocks_timeline_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_timeline_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_timeline_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_timeline_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum__pages_v_blocks_timeline_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_leaders_slider_header_layout" AS ENUM('split', 'stacked', 'wide', 'caption', 'none');
  CREATE TYPE "payload"."enum__pages_v_blocks_leaders_slider_header_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum__pages_v_blocks_leaders_slider_header_cta_style" AS ENUM('ink', 'light', 'ghost', 'arrow');
  CREATE TYPE "payload"."enum__pages_v_blocks_leaders_slider_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum__pages_v_blocks_leaders_slider_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_leaders_slider_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_leaders_slider_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_leaders_slider_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum__pages_v_blocks_leaders_slider_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_insights_grid_header_layout" AS ENUM('split', 'stacked', 'wide', 'caption', 'none');
  CREATE TYPE "payload"."enum__pages_v_blocks_insights_grid_header_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum__pages_v_blocks_insights_grid_header_cta_style" AS ENUM('ink', 'light', 'ghost', 'arrow');
  CREATE TYPE "payload"."enum__pages_v_blocks_insights_grid_type" AS ENUM('all', 'article', 'case-study', 'press', 'report');
  CREATE TYPE "payload"."enum__pages_v_blocks_insights_grid_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum__pages_v_blocks_insights_grid_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_insights_grid_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_insights_grid_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_insights_grid_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum__pages_v_blocks_insights_grid_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_jobs_list_header_layout" AS ENUM('split', 'stacked', 'wide', 'caption', 'none');
  CREATE TYPE "payload"."enum__pages_v_blocks_jobs_list_header_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum__pages_v_blocks_jobs_list_header_cta_style" AS ENUM('ink', 'light', 'ghost', 'arrow');
  CREATE TYPE "payload"."enum__pages_v_blocks_jobs_list_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum__pages_v_blocks_jobs_list_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_jobs_list_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_jobs_list_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_jobs_list_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum__pages_v_blocks_jobs_list_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_downloads_list_header_layout" AS ENUM('split', 'stacked', 'wide', 'caption', 'none');
  CREATE TYPE "payload"."enum__pages_v_blocks_downloads_list_header_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum__pages_v_blocks_downloads_list_header_cta_style" AS ENUM('ink', 'light', 'ghost', 'arrow');
  CREATE TYPE "payload"."enum__pages_v_blocks_downloads_list_type" AS ENUM('all', 'brochure', 'report', 'credential');
  CREATE TYPE "payload"."enum__pages_v_blocks_downloads_list_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum__pages_v_blocks_downloads_list_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_downloads_list_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_downloads_list_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_downloads_list_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum__pages_v_blocks_downloads_list_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_cta_band_ctas_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum__pages_v_blocks_cta_band_ctas_cta_style" AS ENUM('ink', 'light', 'ghost', 'arrow');
  CREATE TYPE "payload"."enum__pages_v_blocks_cta_band_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum__pages_v_blocks_cta_band_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_cta_band_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_cta_band_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_cta_band_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum__pages_v_blocks_cta_band_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_enquiry_band_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum__pages_v_blocks_enquiry_band_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_enquiry_band_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_enquiry_band_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_enquiry_band_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum__pages_v_blocks_enquiry_band_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_contact_block_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum__pages_v_blocks_contact_block_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_contact_block_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_contact_block_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_contact_block_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum__pages_v_blocks_contact_block_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_careers_band_header_layout" AS ENUM('split', 'stacked', 'wide', 'caption', 'none');
  CREATE TYPE "payload"."enum__pages_v_blocks_careers_band_header_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum__pages_v_blocks_careers_band_header_cta_style" AS ENUM('ink', 'light', 'ghost', 'arrow');
  CREATE TYPE "payload"."enum__pages_v_blocks_careers_band_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum__pages_v_blocks_careers_band_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_careers_band_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_careers_band_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_careers_band_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum__pages_v_blocks_careers_band_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_careers_apply_section_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum__pages_v_blocks_careers_apply_section_spacing_top" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_careers_apply_section_spacing_bottom" AS ENUM('none', '72', '96', '150', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_careers_apply_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_careers_apply_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum__pages_v_blocks_careers_apply_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum__pages_v_version_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum__pages_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__pages_v_published_locale" AS ENUM('en');
  CREATE TYPE "payload"."enum_in_cta_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum_in_cta_cta_style" AS ENUM('ink', 'light', 'ghost', 'arrow');
  CREATE TYPE "payload"."enum_insights_type" AS ENUM('article', 'case-study', 'press', 'report');
  CREATE TYPE "payload"."enum_insights_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum_insights_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__in_cta_v_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum__in_cta_v_cta_style" AS ENUM('ink', 'light', 'ghost', 'arrow');
  CREATE TYPE "payload"."enum__insights_v_version_type" AS ENUM('article', 'case-study', 'press', 'report');
  CREATE TYPE "payload"."enum__insights_v_version_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum__insights_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__insights_v_published_locale" AS ENUM('en');
  CREATE TYPE "payload"."enum_projects_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum_projects_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__projects_v_version_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum__projects_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__projects_v_published_locale" AS ENUM('en');
  CREATE TYPE "payload"."enum_downloads_type" AS ENUM('brochure', 'report', 'credential');
  CREATE TYPE "payload"."enum_downloads_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum_downloads_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__downloads_v_version_type" AS ENUM('brochure', 'report', 'credential');
  CREATE TYPE "payload"."enum__downloads_v_version_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum__downloads_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__downloads_v_published_locale" AS ENUM('en');
  CREATE TYPE "payload"."enum_divisions_pattern" AS ENUM('0', '1', '2', '3');
  CREATE TYPE "payload"."enum_divisions_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum_divisions_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__divisions_v_version_pattern" AS ENUM('0', '1', '2', '3');
  CREATE TYPE "payload"."enum__divisions_v_version_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum__divisions_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__divisions_v_published_locale" AS ENUM('en');
  CREATE TYPE "payload"."enum_stats_group" AS ENUM('Scale', 'People', 'Trust', 'Expertise', 'Other');
  CREATE TYPE "payload"."enum_stats_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum_stats_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__stats_v_version_group" AS ENUM('Scale', 'People', 'Trust', 'Expertise', 'Other');
  CREATE TYPE "payload"."enum__stats_v_version_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum__stats_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__stats_v_published_locale" AS ENUM('en');
  CREATE TYPE "payload"."enum_people_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum_people_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__people_v_version_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum__people_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__people_v_published_locale" AS ENUM('en');
  CREATE TYPE "payload"."enum_milestones_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum_milestones_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__milestones_v_version_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum__milestones_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__milestones_v_published_locale" AS ENUM('en');
  CREATE TYPE "payload"."enum_sectors_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum_sectors_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__sectors_v_version_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum__sectors_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__sectors_v_published_locale" AS ENUM('en');
  CREATE TYPE "payload"."enum_clients_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum_clients_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__clients_v_version_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum__clients_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__clients_v_published_locale" AS ENUM('en');
  CREATE TYPE "payload"."enum_jobs_type" AS ENUM('full-time', 'contract', 'internship');
  CREATE TYPE "payload"."enum_jobs_status" AS ENUM('draft', 'open', 'closed');
  CREATE TYPE "payload"."enum_applications_locale" AS ENUM('en');
  CREATE TYPE "payload"."enum_applications_status" AS ENUM('new', 'screening', 'interview', 'offer', 'hired', 'rejected');
  CREATE TYPE "payload"."enum_leads_status" AS ENUM('new', 'contacted', 'qualified', 'won', 'lost', 'spam');
  CREATE TYPE "payload"."enum_leads_locale" AS ENUM('en');
  CREATE TYPE "payload"."enum_users_roles" AS ENUM('superAdmin', 'publisher', 'editor', 'hr', 'sales');
  CREATE TYPE "payload"."enum_audit_logs_action" AS ENUM('create', 'update', 'publish', 'delete', 'login', 'logout', 'export');
  CREATE TYPE "payload"."enum_webhooks_events" AS ENUM('content.published', 'lead.created', 'lead.updated', 'application.created', 'job.closed');
  CREATE TYPE "payload"."enum_redirects_to_type" AS ENUM('reference', 'custom');
  CREATE TYPE "payload"."enum_forms_confirmation_type" AS ENUM('message', 'redirect');
  CREATE TYPE "payload"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'sendEmail', 'deliverWebhook', 'notifyLead', 'notifyApplication', 'closeExpiredJobs', 'schedulePublish');
  CREATE TYPE "payload"."enum_payload_jobs_log_state" AS ENUM('failed', 'succeeded');
  CREATE TYPE "payload"."enum_payload_jobs_task_slug" AS ENUM('inline', 'sendEmail', 'deliverWebhook', 'notifyLead', 'notifyApplication', 'closeExpiredJobs', 'schedulePublish');
  CREATE TYPE "payload"."enum_payload_folders_folder_type" AS ENUM('media');
  CREATE TYPE "payload"."enum_header_items_children_link_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum_header_items_kind" AS ENUM('link', 'dropdown');
  CREATE TYPE "payload"."enum_header_items_link_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum_header_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum_header_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum_header_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__header_v_version_items_children_link_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum__header_v_version_items_kind" AS ENUM('link', 'dropdown');
  CREATE TYPE "payload"."enum__header_v_version_items_link_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum__header_v_version_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum__header_v_version_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum__header_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__header_v_published_locale" AS ENUM('en');
  CREATE TYPE "payload"."enum_footer_columns_links_link_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum_footer_legal_link_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum_footer_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum_footer_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__footer_v_version_columns_links_link_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum__footer_v_version_legal_link_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum__footer_v_version_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum__footer_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__footer_v_published_locale" AS ENUM('en');
  CREATE TYPE "payload"."enum_site_settings_motion_disabled" AS ENUM('field', 'reveal', 'imageReveal', 'tiles', 'veil', 'preloader', 'countUp');
  CREATE TYPE "payload"."enum_site_settings_motion_tier" AS ENUM('auto', 'full', 'lite', 'off');
  CREATE TYPE "payload"."enum_ui_strings_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum_ui_strings_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__ui_strings_v_version_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum__ui_strings_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__ui_strings_v_published_locale" AS ENUM('en');
  CREATE TYPE "payload"."enum_module_strings_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum_module_strings_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__module_strings_v_version_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum__module_strings_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__module_strings_v_published_locale" AS ENUM('en');
  CREATE TYPE "payload"."enum_announcement_bar_link_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum_announcement_bar_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum_announcement_bar_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum_announcement_bar_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__announcement_bar_v_version_link_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum__announcement_bar_v_version_theme" AS ENUM('cotton', 'ink', 'navy');
  CREATE TYPE "payload"."enum__announcement_bar_v_version_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum__announcement_bar_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__announcement_bar_v_published_locale" AS ENUM('en');
  CREATE TYPE "payload"."enum_cookie_consent_categories_key" AS ENUM('necessary', 'analytics', 'marketing');
  CREATE TYPE "payload"."enum_cookie_consent_policy_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum_cookie_consent_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum_cookie_consent_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__cookie_consent_v_version_categories_key" AS ENUM('necessary', 'analytics', 'marketing');
  CREATE TYPE "payload"."enum__cookie_consent_v_version_policy_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum__cookie_consent_v_version_review_status" AS ENUM('none', 'pending', 'changesRequested');
  CREATE TYPE "payload"."enum__cookie_consent_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__cookie_consent_v_published_locale" AS ENUM('en');
  CREATE TABLE "payload"."pages_blocks_hero_field" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"pattern" "payload"."enum_pages_blocks_hero_field_pattern" DEFAULT '0',
  	"wide" boolean,
  	"small_on_phones" boolean,
  	"section_theme" "payload"."enum_pages_blocks_hero_field_section_theme" DEFAULT 'ink',
  	"section_spacing_top" "payload"."enum_pages_blocks_hero_field_section_spacing_top" DEFAULT 'none',
  	"section_spacing_bottom" "payload"."enum_pages_blocks_hero_field_section_spacing_bottom" DEFAULT 'none',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum_pages_blocks_hero_field_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum_pages_blocks_hero_field_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum_pages_blocks_hero_field_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_hero_field_locales" (
  	"label" varchar,
  	"sub" varchar,
  	"title" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_split_images" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"columns" numeric,
  	"pattern" "payload"."enum_pages_blocks_split_images_pattern" DEFAULT '0'
  );
  
  CREATE TABLE "payload"."pages_blocks_split" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_layout" "payload"."enum_pages_blocks_split_header_layout" DEFAULT 'split',
  	"header_compact_title" boolean,
  	"header_wide_title" boolean,
  	"header_title_width" numeric,
  	"header_cta_type" "payload"."enum_pages_blocks_split_header_cta_type" DEFAULT 'internal',
  	"header_cta_new_tab" boolean,
  	"header_cta_page_id" integer,
  	"header_cta_url" varchar,
  	"header_cta_anchor" varchar,
  	"header_cta_email" varchar,
  	"header_cta_tel" varchar,
  	"header_cta_file_id" integer,
  	"header_cta_division_id" integer,
  	"header_cta_style" "payload"."enum_pages_blocks_split_header_cta_style" DEFAULT 'ink',
  	"pictures" "payload"."enum_pages_blocks_split_pictures" DEFAULT 'none',
  	"section_theme" "payload"."enum_pages_blocks_split_section_theme" DEFAULT 'cotton',
  	"section_spacing_top" "payload"."enum_pages_blocks_split_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum_pages_blocks_split_section_spacing_bottom" DEFAULT 'none',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum_pages_blocks_split_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum_pages_blocks_split_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum_pages_blocks_split_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_split_locales" (
  	"header_label" varchar,
  	"header_title" varchar,
  	"header_lede" varchar,
  	"header_body" varchar,
  	"header_cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_intro_figures" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"stat_id" integer
  );
  
  CREATE TABLE "payload"."pages_blocks_intro_figures_locales" (
  	"value" varchar,
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_intro" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"extra" "payload"."enum_pages_blocks_intro_extra" DEFAULT 'none',
  	"section_theme" "payload"."enum_pages_blocks_intro_section_theme" DEFAULT 'cotton',
  	"section_spacing_top" "payload"."enum_pages_blocks_intro_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum_pages_blocks_intro_section_spacing_bottom" DEFAULT 'none',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum_pages_blocks_intro_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum_pages_blocks_intro_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum_pages_blocks_intro_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_intro_locales" (
  	"label" varchar DEFAULT 'Intro',
  	"lead" varchar,
  	"body" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_tile_image" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"mobile_image_id" integer,
  	"edge" "payload"."enum_pages_blocks_tile_image_edge" DEFAULT 'r',
  	"columns" numeric,
  	"section_theme" "payload"."enum_pages_blocks_tile_image_section_theme" DEFAULT 'cotton',
  	"section_spacing_top" "payload"."enum_pages_blocks_tile_image_section_spacing_top" DEFAULT 'none',
  	"section_spacing_bottom" "payload"."enum_pages_blocks_tile_image_section_spacing_bottom" DEFAULT 'none',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum_pages_blocks_tile_image_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum_pages_blocks_tile_image_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum_pages_blocks_tile_image_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_pictures_images" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"columns" numeric,
  	"pattern" "payload"."enum_pages_blocks_pictures_images_pattern" DEFAULT '0'
  );
  
  CREATE TABLE "payload"."pages_blocks_pictures" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"pictures" "payload"."enum_pages_blocks_pictures_pictures" DEFAULT 'pair',
  	"section_theme" "payload"."enum_pages_blocks_pictures_section_theme" DEFAULT 'cotton',
  	"section_spacing_top" "payload"."enum_pages_blocks_pictures_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum_pages_blocks_pictures_section_spacing_bottom" DEFAULT 'none',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum_pages_blocks_pictures_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum_pages_blocks_pictures_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum_pages_blocks_pictures_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"section_theme" "payload"."enum_pages_blocks_rich_text_section_theme" DEFAULT 'cotton',
  	"section_spacing_top" "payload"."enum_pages_blocks_rich_text_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum_pages_blocks_rich_text_section_spacing_bottom" DEFAULT '150',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum_pages_blocks_rich_text_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum_pages_blocks_rich_text_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum_pages_blocks_rich_text_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_rich_text_locales" (
  	"label" varchar,
  	"title" varchar,
  	"body" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_stat_groups_groups_figures" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"stat_id" integer
  );
  
  CREATE TABLE "payload"."pages_blocks_stat_groups_groups_figures_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_stat_groups_groups" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_stat_groups_groups_locales" (
  	"title" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_stat_groups" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"section_theme" "payload"."enum_pages_blocks_stat_groups_section_theme" DEFAULT 'cotton',
  	"section_spacing_top" "payload"."enum_pages_blocks_stat_groups_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum_pages_blocks_stat_groups_section_spacing_bottom" DEFAULT 'none',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum_pages_blocks_stat_groups_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum_pages_blocks_stat_groups_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum_pages_blocks_stat_groups_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_stat_groups_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_figure_grid_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"stat_id" integer,
  	"compact" boolean,
  	"meter_show" boolean,
  	"meter_value" numeric,
  	"meter_range" numeric
  );
  
  CREATE TABLE "payload"."pages_blocks_figure_grid_items_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_figure_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_layout" "payload"."enum_pages_blocks_figure_grid_header_layout" DEFAULT 'stacked',
  	"header_compact_title" boolean,
  	"header_wide_title" boolean,
  	"header_title_width" numeric,
  	"header_cta_type" "payload"."enum_pages_blocks_figure_grid_header_cta_type" DEFAULT 'internal',
  	"header_cta_new_tab" boolean,
  	"header_cta_page_id" integer,
  	"header_cta_url" varchar,
  	"header_cta_anchor" varchar,
  	"header_cta_email" varchar,
  	"header_cta_tel" varchar,
  	"header_cta_file_id" integer,
  	"header_cta_division_id" integer,
  	"header_cta_style" "payload"."enum_pages_blocks_figure_grid_header_cta_style" DEFAULT 'ink',
  	"columns" numeric DEFAULT 3,
  	"size" "payload"."enum_pages_blocks_figure_grid_size" DEFAULT 'f96',
  	"small_on_phones" boolean,
  	"pattern" "payload"."enum_pages_blocks_figure_grid_pattern" DEFAULT 'none',
  	"section_theme" "payload"."enum_pages_blocks_figure_grid_section_theme" DEFAULT 'ink',
  	"section_spacing_top" "payload"."enum_pages_blocks_figure_grid_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum_pages_blocks_figure_grid_section_spacing_bottom" DEFAULT '150',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum_pages_blocks_figure_grid_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum_pages_blocks_figure_grid_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum_pages_blocks_figure_grid_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_figure_grid_locales" (
  	"header_label" varchar,
  	"header_title" varchar,
  	"header_lede" varchar,
  	"header_body" varchar,
  	"header_cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_numbered_list_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_numbered_list_items_locales" (
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_numbered_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_layout" "payload"."enum_pages_blocks_numbered_list_header_layout" DEFAULT 'wide',
  	"header_compact_title" boolean,
  	"header_wide_title" boolean,
  	"header_title_width" numeric,
  	"header_cta_type" "payload"."enum_pages_blocks_numbered_list_header_cta_type" DEFAULT 'internal',
  	"header_cta_new_tab" boolean,
  	"header_cta_page_id" integer,
  	"header_cta_url" varchar,
  	"header_cta_anchor" varchar,
  	"header_cta_email" varchar,
  	"header_cta_tel" varchar,
  	"header_cta_file_id" integer,
  	"header_cta_division_id" integer,
  	"header_cta_style" "payload"."enum_pages_blocks_numbered_list_header_cta_style" DEFAULT 'ink',
  	"source" "payload"."enum_pages_blocks_numbered_list_source" DEFAULT 'manual',
  	"columns" numeric DEFAULT 2,
  	"rows" numeric,
  	"size" "payload"."enum_pages_blocks_numbered_list_size" DEFAULT 'b22',
  	"section_theme" "payload"."enum_pages_blocks_numbered_list_section_theme" DEFAULT 'cotton',
  	"section_spacing_top" "payload"."enum_pages_blocks_numbered_list_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum_pages_blocks_numbered_list_section_spacing_bottom" DEFAULT 'none',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum_pages_blocks_numbered_list_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum_pages_blocks_numbered_list_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum_pages_blocks_numbered_list_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_numbered_list_locales" (
  	"header_label" varchar,
  	"header_title" varchar,
  	"header_lede" varchar,
  	"header_body" varchar,
  	"header_cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_row_list_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_row_list_rows_locales" (
  	"title" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_row_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_layout" "payload"."enum_pages_blocks_row_list_header_layout" DEFAULT 'stacked',
  	"header_compact_title" boolean,
  	"header_wide_title" boolean,
  	"header_title_width" numeric,
  	"header_cta_type" "payload"."enum_pages_blocks_row_list_header_cta_type" DEFAULT 'internal',
  	"header_cta_new_tab" boolean,
  	"header_cta_page_id" integer,
  	"header_cta_url" varchar,
  	"header_cta_anchor" varchar,
  	"header_cta_email" varchar,
  	"header_cta_tel" varchar,
  	"header_cta_file_id" integer,
  	"header_cta_division_id" integer,
  	"header_cta_style" "payload"."enum_pages_blocks_row_list_header_cta_style" DEFAULT 'ink',
  	"section_theme" "payload"."enum_pages_blocks_row_list_section_theme" DEFAULT 'cotton',
  	"section_spacing_top" "payload"."enum_pages_blocks_row_list_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum_pages_blocks_row_list_section_spacing_bottom" DEFAULT '150',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum_pages_blocks_row_list_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum_pages_blocks_row_list_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum_pages_blocks_row_list_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_row_list_locales" (
  	"header_label" varchar,
  	"header_title" varchar,
  	"header_lede" varchar,
  	"header_body" varchar,
  	"header_cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_item_grid_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"pattern" "payload"."enum_pages_blocks_item_grid_items_pattern" DEFAULT '0'
  );
  
  CREATE TABLE "payload"."pages_blocks_item_grid_items_locales" (
  	"title" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_item_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_layout" "payload"."enum_pages_blocks_item_grid_header_layout" DEFAULT 'caption',
  	"header_compact_title" boolean,
  	"header_wide_title" boolean,
  	"header_title_width" numeric,
  	"header_cta_type" "payload"."enum_pages_blocks_item_grid_header_cta_type" DEFAULT 'internal',
  	"header_cta_new_tab" boolean,
  	"header_cta_page_id" integer,
  	"header_cta_url" varchar,
  	"header_cta_anchor" varchar,
  	"header_cta_email" varchar,
  	"header_cta_tel" varchar,
  	"header_cta_file_id" integer,
  	"header_cta_division_id" integer,
  	"header_cta_style" "payload"."enum_pages_blocks_item_grid_header_cta_style" DEFAULT 'ink',
  	"columns" numeric DEFAULT 3,
  	"photos" boolean,
  	"section_theme" "payload"."enum_pages_blocks_item_grid_section_theme" DEFAULT 'cotton',
  	"section_spacing_top" "payload"."enum_pages_blocks_item_grid_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum_pages_blocks_item_grid_section_spacing_bottom" DEFAULT 'none',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum_pages_blocks_item_grid_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum_pages_blocks_item_grid_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum_pages_blocks_item_grid_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_item_grid_locales" (
  	"header_label" varchar,
  	"header_title" varchar,
  	"header_lede" varchar,
  	"header_body" varchar,
  	"header_cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_timeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_layout" "payload"."enum_pages_blocks_timeline_header_layout" DEFAULT 'split',
  	"header_compact_title" boolean,
  	"header_wide_title" boolean,
  	"header_title_width" numeric,
  	"header_cta_type" "payload"."enum_pages_blocks_timeline_header_cta_type" DEFAULT 'internal',
  	"header_cta_new_tab" boolean,
  	"header_cta_page_id" integer,
  	"header_cta_url" varchar,
  	"header_cta_anchor" varchar,
  	"header_cta_email" varchar,
  	"header_cta_tel" varchar,
  	"header_cta_file_id" integer,
  	"header_cta_division_id" integer,
  	"header_cta_style" "payload"."enum_pages_blocks_timeline_header_cta_style" DEFAULT 'ink',
  	"section_theme" "payload"."enum_pages_blocks_timeline_section_theme" DEFAULT 'navy',
  	"section_spacing_top" "payload"."enum_pages_blocks_timeline_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum_pages_blocks_timeline_section_spacing_bottom" DEFAULT '150',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum_pages_blocks_timeline_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum_pages_blocks_timeline_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum_pages_blocks_timeline_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_timeline_locales" (
  	"header_label" varchar,
  	"header_title" varchar,
  	"header_lede" varchar,
  	"header_body" varchar,
  	"header_cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_leaders_slider" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_layout" "payload"."enum_pages_blocks_leaders_slider_header_layout" DEFAULT 'split',
  	"header_compact_title" boolean,
  	"header_wide_title" boolean,
  	"header_title_width" numeric,
  	"header_cta_type" "payload"."enum_pages_blocks_leaders_slider_header_cta_type" DEFAULT 'internal',
  	"header_cta_new_tab" boolean,
  	"header_cta_page_id" integer,
  	"header_cta_url" varchar,
  	"header_cta_anchor" varchar,
  	"header_cta_email" varchar,
  	"header_cta_tel" varchar,
  	"header_cta_file_id" integer,
  	"header_cta_division_id" integer,
  	"header_cta_style" "payload"."enum_pages_blocks_leaders_slider_header_cta_style" DEFAULT 'ink',
  	"section_theme" "payload"."enum_pages_blocks_leaders_slider_section_theme" DEFAULT 'cotton',
  	"section_spacing_top" "payload"."enum_pages_blocks_leaders_slider_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum_pages_blocks_leaders_slider_section_spacing_bottom" DEFAULT '150',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum_pages_blocks_leaders_slider_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum_pages_blocks_leaders_slider_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum_pages_blocks_leaders_slider_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_leaders_slider_locales" (
  	"header_label" varchar,
  	"header_title" varchar,
  	"header_lede" varchar,
  	"header_body" varchar,
  	"header_cta_label" varchar,
  	"group" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_insights_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_layout" "payload"."enum_pages_blocks_insights_grid_header_layout" DEFAULT 'stacked',
  	"header_compact_title" boolean,
  	"header_wide_title" boolean,
  	"header_title_width" numeric,
  	"header_cta_type" "payload"."enum_pages_blocks_insights_grid_header_cta_type" DEFAULT 'internal',
  	"header_cta_new_tab" boolean,
  	"header_cta_page_id" integer,
  	"header_cta_url" varchar,
  	"header_cta_anchor" varchar,
  	"header_cta_email" varchar,
  	"header_cta_tel" varchar,
  	"header_cta_file_id" integer,
  	"header_cta_division_id" integer,
  	"header_cta_style" "payload"."enum_pages_blocks_insights_grid_header_cta_style" DEFAULT 'ink',
  	"type" "payload"."enum_pages_blocks_insights_grid_type" DEFAULT 'all',
  	"limit" numeric DEFAULT 6,
  	"division_id" integer,
  	"tabs" boolean DEFAULT false,
  	"section_theme" "payload"."enum_pages_blocks_insights_grid_section_theme" DEFAULT 'cotton',
  	"section_spacing_top" "payload"."enum_pages_blocks_insights_grid_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum_pages_blocks_insights_grid_section_spacing_bottom" DEFAULT '150',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum_pages_blocks_insights_grid_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum_pages_blocks_insights_grid_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum_pages_blocks_insights_grid_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_insights_grid_locales" (
  	"header_label" varchar,
  	"header_title" varchar,
  	"header_lede" varchar,
  	"header_body" varchar,
  	"header_cta_label" varchar,
  	"empty_text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_jobs_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_layout" "payload"."enum_pages_blocks_jobs_list_header_layout" DEFAULT 'stacked',
  	"header_compact_title" boolean,
  	"header_wide_title" boolean,
  	"header_title_width" numeric,
  	"header_cta_type" "payload"."enum_pages_blocks_jobs_list_header_cta_type" DEFAULT 'internal',
  	"header_cta_new_tab" boolean,
  	"header_cta_page_id" integer,
  	"header_cta_url" varchar,
  	"header_cta_anchor" varchar,
  	"header_cta_email" varchar,
  	"header_cta_tel" varchar,
  	"header_cta_file_id" integer,
  	"header_cta_division_id" integer,
  	"header_cta_style" "payload"."enum_pages_blocks_jobs_list_header_cta_style" DEFAULT 'ink',
  	"division_id" integer,
  	"limit" numeric DEFAULT 10,
  	"section_theme" "payload"."enum_pages_blocks_jobs_list_section_theme" DEFAULT 'cotton',
  	"section_spacing_top" "payload"."enum_pages_blocks_jobs_list_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum_pages_blocks_jobs_list_section_spacing_bottom" DEFAULT '150',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum_pages_blocks_jobs_list_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum_pages_blocks_jobs_list_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum_pages_blocks_jobs_list_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_jobs_list_locales" (
  	"header_label" varchar,
  	"header_title" varchar,
  	"header_lede" varchar,
  	"header_body" varchar,
  	"header_cta_label" varchar,
  	"empty_text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_downloads_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_layout" "payload"."enum_pages_blocks_downloads_list_header_layout" DEFAULT 'stacked',
  	"header_compact_title" boolean,
  	"header_wide_title" boolean,
  	"header_title_width" numeric,
  	"header_cta_type" "payload"."enum_pages_blocks_downloads_list_header_cta_type" DEFAULT 'internal',
  	"header_cta_new_tab" boolean,
  	"header_cta_page_id" integer,
  	"header_cta_url" varchar,
  	"header_cta_anchor" varchar,
  	"header_cta_email" varchar,
  	"header_cta_tel" varchar,
  	"header_cta_file_id" integer,
  	"header_cta_division_id" integer,
  	"header_cta_style" "payload"."enum_pages_blocks_downloads_list_header_cta_style" DEFAULT 'ink',
  	"type" "payload"."enum_pages_blocks_downloads_list_type" DEFAULT 'all',
  	"division_id" integer,
  	"section_theme" "payload"."enum_pages_blocks_downloads_list_section_theme" DEFAULT 'cotton',
  	"section_spacing_top" "payload"."enum_pages_blocks_downloads_list_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum_pages_blocks_downloads_list_section_spacing_bottom" DEFAULT '150',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum_pages_blocks_downloads_list_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum_pages_blocks_downloads_list_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum_pages_blocks_downloads_list_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_downloads_list_locales" (
  	"header_label" varchar,
  	"header_title" varchar,
  	"header_lede" varchar,
  	"header_body" varchar,
  	"header_cta_label" varchar,
  	"empty_text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_cta_band_ctas" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"cta_type" "payload"."enum_pages_blocks_cta_band_ctas_cta_type" DEFAULT 'internal',
  	"cta_new_tab" boolean,
  	"cta_page_id" integer,
  	"cta_url" varchar,
  	"cta_anchor" varchar,
  	"cta_email" varchar,
  	"cta_tel" varchar,
  	"cta_file_id" integer,
  	"cta_division_id" integer,
  	"cta_style" "payload"."enum_pages_blocks_cta_band_ctas_cta_style" DEFAULT 'light'
  );
  
  CREATE TABLE "payload"."pages_blocks_cta_band_ctas_locales" (
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_cta_band" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"section_theme" "payload"."enum_pages_blocks_cta_band_section_theme" DEFAULT 'navy',
  	"section_spacing_top" "payload"."enum_pages_blocks_cta_band_section_spacing_top" DEFAULT 'none',
  	"section_spacing_bottom" "payload"."enum_pages_blocks_cta_band_section_spacing_bottom" DEFAULT 'none',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum_pages_blocks_cta_band_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum_pages_blocks_cta_band_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum_pages_blocks_cta_band_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_cta_band_locales" (
  	"headline" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_enquiry_band" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"form_id" integer,
  	"division" varchar,
  	"section_theme" "payload"."enum_pages_blocks_enquiry_band_section_theme" DEFAULT 'navy',
  	"section_spacing_top" "payload"."enum_pages_blocks_enquiry_band_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum_pages_blocks_enquiry_band_section_spacing_bottom" DEFAULT '150',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum_pages_blocks_enquiry_band_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum_pages_blocks_enquiry_band_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum_pages_blocks_enquiry_band_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_enquiry_band_locales" (
  	"label" varchar DEFAULT 'Enquiry form',
  	"title" varchar,
  	"body" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_contact_block" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"form_id" integer,
  	"section_theme" "payload"."enum_pages_blocks_contact_block_section_theme" DEFAULT 'cotton',
  	"section_spacing_top" "payload"."enum_pages_blocks_contact_block_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum_pages_blocks_contact_block_section_spacing_bottom" DEFAULT 'custom',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum_pages_blocks_contact_block_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum_pages_blocks_contact_block_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum_pages_blocks_contact_block_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_contact_block_locales" (
  	"office_label" varchar,
  	"address" varchar,
  	"form_label" varchar,
  	"intro" varchar,
  	"careers_label" varchar,
  	"careers_text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_careers_band" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_layout" "payload"."enum_pages_blocks_careers_band_header_layout" DEFAULT 'split',
  	"header_compact_title" boolean,
  	"header_wide_title" boolean,
  	"header_title_width" numeric,
  	"header_cta_type" "payload"."enum_pages_blocks_careers_band_header_cta_type" DEFAULT 'internal',
  	"header_cta_new_tab" boolean,
  	"header_cta_page_id" integer,
  	"header_cta_url" varchar,
  	"header_cta_anchor" varchar,
  	"header_cta_email" varchar,
  	"header_cta_tel" varchar,
  	"header_cta_file_id" integer,
  	"header_cta_division_id" integer,
  	"header_cta_style" "payload"."enum_pages_blocks_careers_band_header_cta_style" DEFAULT 'ink',
  	"section_theme" "payload"."enum_pages_blocks_careers_band_section_theme" DEFAULT 'ink',
  	"section_spacing_top" "payload"."enum_pages_blocks_careers_band_section_spacing_top" DEFAULT 'none',
  	"section_spacing_bottom" "payload"."enum_pages_blocks_careers_band_section_spacing_bottom" DEFAULT 'none',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum_pages_blocks_careers_band_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum_pages_blocks_careers_band_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum_pages_blocks_careers_band_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_careers_band_locales" (
  	"header_label" varchar,
  	"header_title" varchar,
  	"header_lede" varchar,
  	"header_body" varchar,
  	"header_cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_careers_apply" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"section_theme" "payload"."enum_pages_blocks_careers_apply_section_theme" DEFAULT 'navy',
  	"section_spacing_top" "payload"."enum_pages_blocks_careers_apply_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum_pages_blocks_careers_apply_section_spacing_bottom" DEFAULT '150',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum_pages_blocks_careers_apply_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum_pages_blocks_careers_apply_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum_pages_blocks_careers_apply_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_careers_apply_locales" (
  	"label" varchar DEFAULT 'Open application',
  	"title" varchar,
  	"body" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_breadcrumbs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"doc_id" integer,
  	"url" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "payload"."pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"meta_noindex" boolean DEFAULT false,
  	"parent_id" integer,
  	"sideways" boolean,
  	"hide_footer_on_desktop" boolean,
  	"published_at" timestamp(3) with time zone,
  	"review_status" "payload"."enum_pages_review_status" DEFAULT 'none',
  	"review_note" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "payload"."enum_pages_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "payload"."pages_locales" (
  	"title" varchar,
  	"meta_title" varchar,
  	"meta_image_id" integer,
  	"meta_description" varchar,
  	"generate_slug" boolean DEFAULT true,
  	"slug" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."pages_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"divisions_id" integer,
  	"insights_id" integer,
  	"jobs_id" integer,
  	"projects_id" integer
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_hero_field" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"pattern" "payload"."enum__pages_v_blocks_hero_field_pattern" DEFAULT '0',
  	"wide" boolean,
  	"small_on_phones" boolean,
  	"section_theme" "payload"."enum__pages_v_blocks_hero_field_section_theme" DEFAULT 'ink',
  	"section_spacing_top" "payload"."enum__pages_v_blocks_hero_field_section_spacing_top" DEFAULT 'none',
  	"section_spacing_bottom" "payload"."enum__pages_v_blocks_hero_field_section_spacing_bottom" DEFAULT 'none',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum__pages_v_blocks_hero_field_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum__pages_v_blocks_hero_field_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum__pages_v_blocks_hero_field_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_hero_field_locales" (
  	"label" varchar,
  	"sub" varchar,
  	"title" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_split_images" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"columns" numeric,
  	"pattern" "payload"."enum__pages_v_blocks_split_images_pattern" DEFAULT '0',
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_split" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_layout" "payload"."enum__pages_v_blocks_split_header_layout" DEFAULT 'split',
  	"header_compact_title" boolean,
  	"header_wide_title" boolean,
  	"header_title_width" numeric,
  	"header_cta_type" "payload"."enum__pages_v_blocks_split_header_cta_type" DEFAULT 'internal',
  	"header_cta_new_tab" boolean,
  	"header_cta_page_id" integer,
  	"header_cta_url" varchar,
  	"header_cta_anchor" varchar,
  	"header_cta_email" varchar,
  	"header_cta_tel" varchar,
  	"header_cta_file_id" integer,
  	"header_cta_division_id" integer,
  	"header_cta_style" "payload"."enum__pages_v_blocks_split_header_cta_style" DEFAULT 'ink',
  	"pictures" "payload"."enum__pages_v_blocks_split_pictures" DEFAULT 'none',
  	"section_theme" "payload"."enum__pages_v_blocks_split_section_theme" DEFAULT 'cotton',
  	"section_spacing_top" "payload"."enum__pages_v_blocks_split_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum__pages_v_blocks_split_section_spacing_bottom" DEFAULT 'none',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum__pages_v_blocks_split_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum__pages_v_blocks_split_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum__pages_v_blocks_split_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_split_locales" (
  	"header_label" varchar,
  	"header_title" varchar,
  	"header_lede" varchar,
  	"header_body" varchar,
  	"header_cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_intro_figures" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"stat_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_intro_figures_locales" (
  	"value" varchar,
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_intro" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"extra" "payload"."enum__pages_v_blocks_intro_extra" DEFAULT 'none',
  	"section_theme" "payload"."enum__pages_v_blocks_intro_section_theme" DEFAULT 'cotton',
  	"section_spacing_top" "payload"."enum__pages_v_blocks_intro_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum__pages_v_blocks_intro_section_spacing_bottom" DEFAULT 'none',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum__pages_v_blocks_intro_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum__pages_v_blocks_intro_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum__pages_v_blocks_intro_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_intro_locales" (
  	"label" varchar DEFAULT 'Intro',
  	"lead" varchar,
  	"body" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_tile_image" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"mobile_image_id" integer,
  	"edge" "payload"."enum__pages_v_blocks_tile_image_edge" DEFAULT 'r',
  	"columns" numeric,
  	"section_theme" "payload"."enum__pages_v_blocks_tile_image_section_theme" DEFAULT 'cotton',
  	"section_spacing_top" "payload"."enum__pages_v_blocks_tile_image_section_spacing_top" DEFAULT 'none',
  	"section_spacing_bottom" "payload"."enum__pages_v_blocks_tile_image_section_spacing_bottom" DEFAULT 'none',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum__pages_v_blocks_tile_image_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum__pages_v_blocks_tile_image_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum__pages_v_blocks_tile_image_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_pictures_images" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"columns" numeric,
  	"pattern" "payload"."enum__pages_v_blocks_pictures_images_pattern" DEFAULT '0',
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_pictures" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"pictures" "payload"."enum__pages_v_blocks_pictures_pictures" DEFAULT 'pair',
  	"section_theme" "payload"."enum__pages_v_blocks_pictures_section_theme" DEFAULT 'cotton',
  	"section_spacing_top" "payload"."enum__pages_v_blocks_pictures_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum__pages_v_blocks_pictures_section_spacing_bottom" DEFAULT 'none',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum__pages_v_blocks_pictures_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum__pages_v_blocks_pictures_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum__pages_v_blocks_pictures_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"section_theme" "payload"."enum__pages_v_blocks_rich_text_section_theme" DEFAULT 'cotton',
  	"section_spacing_top" "payload"."enum__pages_v_blocks_rich_text_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum__pages_v_blocks_rich_text_section_spacing_bottom" DEFAULT '150',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum__pages_v_blocks_rich_text_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum__pages_v_blocks_rich_text_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum__pages_v_blocks_rich_text_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_rich_text_locales" (
  	"label" varchar,
  	"title" varchar,
  	"body" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_stat_groups_groups_figures" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"stat_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_stat_groups_groups_figures_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_stat_groups_groups" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_stat_groups_groups_locales" (
  	"title" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_stat_groups" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"section_theme" "payload"."enum__pages_v_blocks_stat_groups_section_theme" DEFAULT 'cotton',
  	"section_spacing_top" "payload"."enum__pages_v_blocks_stat_groups_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum__pages_v_blocks_stat_groups_section_spacing_bottom" DEFAULT 'none',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum__pages_v_blocks_stat_groups_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum__pages_v_blocks_stat_groups_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum__pages_v_blocks_stat_groups_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_stat_groups_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_figure_grid_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"stat_id" integer,
  	"compact" boolean,
  	"meter_show" boolean,
  	"meter_value" numeric,
  	"meter_range" numeric,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_figure_grid_items_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_figure_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_layout" "payload"."enum__pages_v_blocks_figure_grid_header_layout" DEFAULT 'stacked',
  	"header_compact_title" boolean,
  	"header_wide_title" boolean,
  	"header_title_width" numeric,
  	"header_cta_type" "payload"."enum__pages_v_blocks_figure_grid_header_cta_type" DEFAULT 'internal',
  	"header_cta_new_tab" boolean,
  	"header_cta_page_id" integer,
  	"header_cta_url" varchar,
  	"header_cta_anchor" varchar,
  	"header_cta_email" varchar,
  	"header_cta_tel" varchar,
  	"header_cta_file_id" integer,
  	"header_cta_division_id" integer,
  	"header_cta_style" "payload"."enum__pages_v_blocks_figure_grid_header_cta_style" DEFAULT 'ink',
  	"columns" numeric DEFAULT 3,
  	"size" "payload"."enum__pages_v_blocks_figure_grid_size" DEFAULT 'f96',
  	"small_on_phones" boolean,
  	"pattern" "payload"."enum__pages_v_blocks_figure_grid_pattern" DEFAULT 'none',
  	"section_theme" "payload"."enum__pages_v_blocks_figure_grid_section_theme" DEFAULT 'ink',
  	"section_spacing_top" "payload"."enum__pages_v_blocks_figure_grid_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum__pages_v_blocks_figure_grid_section_spacing_bottom" DEFAULT '150',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum__pages_v_blocks_figure_grid_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum__pages_v_blocks_figure_grid_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum__pages_v_blocks_figure_grid_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_figure_grid_locales" (
  	"header_label" varchar,
  	"header_title" varchar,
  	"header_lede" varchar,
  	"header_body" varchar,
  	"header_cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_numbered_list_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_numbered_list_items_locales" (
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_numbered_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_layout" "payload"."enum__pages_v_blocks_numbered_list_header_layout" DEFAULT 'wide',
  	"header_compact_title" boolean,
  	"header_wide_title" boolean,
  	"header_title_width" numeric,
  	"header_cta_type" "payload"."enum__pages_v_blocks_numbered_list_header_cta_type" DEFAULT 'internal',
  	"header_cta_new_tab" boolean,
  	"header_cta_page_id" integer,
  	"header_cta_url" varchar,
  	"header_cta_anchor" varchar,
  	"header_cta_email" varchar,
  	"header_cta_tel" varchar,
  	"header_cta_file_id" integer,
  	"header_cta_division_id" integer,
  	"header_cta_style" "payload"."enum__pages_v_blocks_numbered_list_header_cta_style" DEFAULT 'ink',
  	"source" "payload"."enum__pages_v_blocks_numbered_list_source" DEFAULT 'manual',
  	"columns" numeric DEFAULT 2,
  	"rows" numeric,
  	"size" "payload"."enum__pages_v_blocks_numbered_list_size" DEFAULT 'b22',
  	"section_theme" "payload"."enum__pages_v_blocks_numbered_list_section_theme" DEFAULT 'cotton',
  	"section_spacing_top" "payload"."enum__pages_v_blocks_numbered_list_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum__pages_v_blocks_numbered_list_section_spacing_bottom" DEFAULT 'none',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum__pages_v_blocks_numbered_list_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum__pages_v_blocks_numbered_list_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum__pages_v_blocks_numbered_list_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_numbered_list_locales" (
  	"header_label" varchar,
  	"header_title" varchar,
  	"header_lede" varchar,
  	"header_body" varchar,
  	"header_cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_row_list_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_row_list_rows_locales" (
  	"title" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_row_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_layout" "payload"."enum__pages_v_blocks_row_list_header_layout" DEFAULT 'stacked',
  	"header_compact_title" boolean,
  	"header_wide_title" boolean,
  	"header_title_width" numeric,
  	"header_cta_type" "payload"."enum__pages_v_blocks_row_list_header_cta_type" DEFAULT 'internal',
  	"header_cta_new_tab" boolean,
  	"header_cta_page_id" integer,
  	"header_cta_url" varchar,
  	"header_cta_anchor" varchar,
  	"header_cta_email" varchar,
  	"header_cta_tel" varchar,
  	"header_cta_file_id" integer,
  	"header_cta_division_id" integer,
  	"header_cta_style" "payload"."enum__pages_v_blocks_row_list_header_cta_style" DEFAULT 'ink',
  	"section_theme" "payload"."enum__pages_v_blocks_row_list_section_theme" DEFAULT 'cotton',
  	"section_spacing_top" "payload"."enum__pages_v_blocks_row_list_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum__pages_v_blocks_row_list_section_spacing_bottom" DEFAULT '150',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum__pages_v_blocks_row_list_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum__pages_v_blocks_row_list_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum__pages_v_blocks_row_list_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_row_list_locales" (
  	"header_label" varchar,
  	"header_title" varchar,
  	"header_lede" varchar,
  	"header_body" varchar,
  	"header_cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_item_grid_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"pattern" "payload"."enum__pages_v_blocks_item_grid_items_pattern" DEFAULT '0',
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_item_grid_items_locales" (
  	"title" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_item_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_layout" "payload"."enum__pages_v_blocks_item_grid_header_layout" DEFAULT 'caption',
  	"header_compact_title" boolean,
  	"header_wide_title" boolean,
  	"header_title_width" numeric,
  	"header_cta_type" "payload"."enum__pages_v_blocks_item_grid_header_cta_type" DEFAULT 'internal',
  	"header_cta_new_tab" boolean,
  	"header_cta_page_id" integer,
  	"header_cta_url" varchar,
  	"header_cta_anchor" varchar,
  	"header_cta_email" varchar,
  	"header_cta_tel" varchar,
  	"header_cta_file_id" integer,
  	"header_cta_division_id" integer,
  	"header_cta_style" "payload"."enum__pages_v_blocks_item_grid_header_cta_style" DEFAULT 'ink',
  	"columns" numeric DEFAULT 3,
  	"photos" boolean,
  	"section_theme" "payload"."enum__pages_v_blocks_item_grid_section_theme" DEFAULT 'cotton',
  	"section_spacing_top" "payload"."enum__pages_v_blocks_item_grid_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum__pages_v_blocks_item_grid_section_spacing_bottom" DEFAULT 'none',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum__pages_v_blocks_item_grid_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum__pages_v_blocks_item_grid_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum__pages_v_blocks_item_grid_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_item_grid_locales" (
  	"header_label" varchar,
  	"header_title" varchar,
  	"header_lede" varchar,
  	"header_body" varchar,
  	"header_cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_timeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_layout" "payload"."enum__pages_v_blocks_timeline_header_layout" DEFAULT 'split',
  	"header_compact_title" boolean,
  	"header_wide_title" boolean,
  	"header_title_width" numeric,
  	"header_cta_type" "payload"."enum__pages_v_blocks_timeline_header_cta_type" DEFAULT 'internal',
  	"header_cta_new_tab" boolean,
  	"header_cta_page_id" integer,
  	"header_cta_url" varchar,
  	"header_cta_anchor" varchar,
  	"header_cta_email" varchar,
  	"header_cta_tel" varchar,
  	"header_cta_file_id" integer,
  	"header_cta_division_id" integer,
  	"header_cta_style" "payload"."enum__pages_v_blocks_timeline_header_cta_style" DEFAULT 'ink',
  	"section_theme" "payload"."enum__pages_v_blocks_timeline_section_theme" DEFAULT 'navy',
  	"section_spacing_top" "payload"."enum__pages_v_blocks_timeline_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum__pages_v_blocks_timeline_section_spacing_bottom" DEFAULT '150',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum__pages_v_blocks_timeline_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum__pages_v_blocks_timeline_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum__pages_v_blocks_timeline_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_timeline_locales" (
  	"header_label" varchar,
  	"header_title" varchar,
  	"header_lede" varchar,
  	"header_body" varchar,
  	"header_cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_leaders_slider" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_layout" "payload"."enum__pages_v_blocks_leaders_slider_header_layout" DEFAULT 'split',
  	"header_compact_title" boolean,
  	"header_wide_title" boolean,
  	"header_title_width" numeric,
  	"header_cta_type" "payload"."enum__pages_v_blocks_leaders_slider_header_cta_type" DEFAULT 'internal',
  	"header_cta_new_tab" boolean,
  	"header_cta_page_id" integer,
  	"header_cta_url" varchar,
  	"header_cta_anchor" varchar,
  	"header_cta_email" varchar,
  	"header_cta_tel" varchar,
  	"header_cta_file_id" integer,
  	"header_cta_division_id" integer,
  	"header_cta_style" "payload"."enum__pages_v_blocks_leaders_slider_header_cta_style" DEFAULT 'ink',
  	"section_theme" "payload"."enum__pages_v_blocks_leaders_slider_section_theme" DEFAULT 'cotton',
  	"section_spacing_top" "payload"."enum__pages_v_blocks_leaders_slider_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum__pages_v_blocks_leaders_slider_section_spacing_bottom" DEFAULT '150',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum__pages_v_blocks_leaders_slider_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum__pages_v_blocks_leaders_slider_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum__pages_v_blocks_leaders_slider_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_leaders_slider_locales" (
  	"header_label" varchar,
  	"header_title" varchar,
  	"header_lede" varchar,
  	"header_body" varchar,
  	"header_cta_label" varchar,
  	"group" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_insights_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_layout" "payload"."enum__pages_v_blocks_insights_grid_header_layout" DEFAULT 'stacked',
  	"header_compact_title" boolean,
  	"header_wide_title" boolean,
  	"header_title_width" numeric,
  	"header_cta_type" "payload"."enum__pages_v_blocks_insights_grid_header_cta_type" DEFAULT 'internal',
  	"header_cta_new_tab" boolean,
  	"header_cta_page_id" integer,
  	"header_cta_url" varchar,
  	"header_cta_anchor" varchar,
  	"header_cta_email" varchar,
  	"header_cta_tel" varchar,
  	"header_cta_file_id" integer,
  	"header_cta_division_id" integer,
  	"header_cta_style" "payload"."enum__pages_v_blocks_insights_grid_header_cta_style" DEFAULT 'ink',
  	"type" "payload"."enum__pages_v_blocks_insights_grid_type" DEFAULT 'all',
  	"limit" numeric DEFAULT 6,
  	"division_id" integer,
  	"tabs" boolean DEFAULT false,
  	"section_theme" "payload"."enum__pages_v_blocks_insights_grid_section_theme" DEFAULT 'cotton',
  	"section_spacing_top" "payload"."enum__pages_v_blocks_insights_grid_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum__pages_v_blocks_insights_grid_section_spacing_bottom" DEFAULT '150',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum__pages_v_blocks_insights_grid_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum__pages_v_blocks_insights_grid_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum__pages_v_blocks_insights_grid_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_insights_grid_locales" (
  	"header_label" varchar,
  	"header_title" varchar,
  	"header_lede" varchar,
  	"header_body" varchar,
  	"header_cta_label" varchar,
  	"empty_text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_jobs_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_layout" "payload"."enum__pages_v_blocks_jobs_list_header_layout" DEFAULT 'stacked',
  	"header_compact_title" boolean,
  	"header_wide_title" boolean,
  	"header_title_width" numeric,
  	"header_cta_type" "payload"."enum__pages_v_blocks_jobs_list_header_cta_type" DEFAULT 'internal',
  	"header_cta_new_tab" boolean,
  	"header_cta_page_id" integer,
  	"header_cta_url" varchar,
  	"header_cta_anchor" varchar,
  	"header_cta_email" varchar,
  	"header_cta_tel" varchar,
  	"header_cta_file_id" integer,
  	"header_cta_division_id" integer,
  	"header_cta_style" "payload"."enum__pages_v_blocks_jobs_list_header_cta_style" DEFAULT 'ink',
  	"division_id" integer,
  	"limit" numeric DEFAULT 10,
  	"section_theme" "payload"."enum__pages_v_blocks_jobs_list_section_theme" DEFAULT 'cotton',
  	"section_spacing_top" "payload"."enum__pages_v_blocks_jobs_list_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum__pages_v_blocks_jobs_list_section_spacing_bottom" DEFAULT '150',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum__pages_v_blocks_jobs_list_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum__pages_v_blocks_jobs_list_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum__pages_v_blocks_jobs_list_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_jobs_list_locales" (
  	"header_label" varchar,
  	"header_title" varchar,
  	"header_lede" varchar,
  	"header_body" varchar,
  	"header_cta_label" varchar,
  	"empty_text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_downloads_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_layout" "payload"."enum__pages_v_blocks_downloads_list_header_layout" DEFAULT 'stacked',
  	"header_compact_title" boolean,
  	"header_wide_title" boolean,
  	"header_title_width" numeric,
  	"header_cta_type" "payload"."enum__pages_v_blocks_downloads_list_header_cta_type" DEFAULT 'internal',
  	"header_cta_new_tab" boolean,
  	"header_cta_page_id" integer,
  	"header_cta_url" varchar,
  	"header_cta_anchor" varchar,
  	"header_cta_email" varchar,
  	"header_cta_tel" varchar,
  	"header_cta_file_id" integer,
  	"header_cta_division_id" integer,
  	"header_cta_style" "payload"."enum__pages_v_blocks_downloads_list_header_cta_style" DEFAULT 'ink',
  	"type" "payload"."enum__pages_v_blocks_downloads_list_type" DEFAULT 'all',
  	"division_id" integer,
  	"section_theme" "payload"."enum__pages_v_blocks_downloads_list_section_theme" DEFAULT 'cotton',
  	"section_spacing_top" "payload"."enum__pages_v_blocks_downloads_list_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum__pages_v_blocks_downloads_list_section_spacing_bottom" DEFAULT '150',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum__pages_v_blocks_downloads_list_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum__pages_v_blocks_downloads_list_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum__pages_v_blocks_downloads_list_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_downloads_list_locales" (
  	"header_label" varchar,
  	"header_title" varchar,
  	"header_lede" varchar,
  	"header_body" varchar,
  	"header_cta_label" varchar,
  	"empty_text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_cta_band_ctas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"cta_type" "payload"."enum__pages_v_blocks_cta_band_ctas_cta_type" DEFAULT 'internal',
  	"cta_new_tab" boolean,
  	"cta_page_id" integer,
  	"cta_url" varchar,
  	"cta_anchor" varchar,
  	"cta_email" varchar,
  	"cta_tel" varchar,
  	"cta_file_id" integer,
  	"cta_division_id" integer,
  	"cta_style" "payload"."enum__pages_v_blocks_cta_band_ctas_cta_style" DEFAULT 'light',
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_cta_band_ctas_locales" (
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_cta_band" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"section_theme" "payload"."enum__pages_v_blocks_cta_band_section_theme" DEFAULT 'navy',
  	"section_spacing_top" "payload"."enum__pages_v_blocks_cta_band_section_spacing_top" DEFAULT 'none',
  	"section_spacing_bottom" "payload"."enum__pages_v_blocks_cta_band_section_spacing_bottom" DEFAULT 'none',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum__pages_v_blocks_cta_band_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum__pages_v_blocks_cta_band_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum__pages_v_blocks_cta_band_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_cta_band_locales" (
  	"headline" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_enquiry_band" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"form_id" integer,
  	"division" varchar,
  	"section_theme" "payload"."enum__pages_v_blocks_enquiry_band_section_theme" DEFAULT 'navy',
  	"section_spacing_top" "payload"."enum__pages_v_blocks_enquiry_band_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum__pages_v_blocks_enquiry_band_section_spacing_bottom" DEFAULT '150',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum__pages_v_blocks_enquiry_band_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum__pages_v_blocks_enquiry_band_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum__pages_v_blocks_enquiry_band_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_enquiry_band_locales" (
  	"label" varchar DEFAULT 'Enquiry form',
  	"title" varchar,
  	"body" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_contact_block" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"form_id" integer,
  	"section_theme" "payload"."enum__pages_v_blocks_contact_block_section_theme" DEFAULT 'cotton',
  	"section_spacing_top" "payload"."enum__pages_v_blocks_contact_block_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum__pages_v_blocks_contact_block_section_spacing_bottom" DEFAULT 'custom',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum__pages_v_blocks_contact_block_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum__pages_v_blocks_contact_block_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum__pages_v_blocks_contact_block_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_contact_block_locales" (
  	"office_label" varchar,
  	"address" varchar,
  	"form_label" varchar,
  	"intro" varchar,
  	"careers_label" varchar,
  	"careers_text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_careers_band" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_layout" "payload"."enum__pages_v_blocks_careers_band_header_layout" DEFAULT 'split',
  	"header_compact_title" boolean,
  	"header_wide_title" boolean,
  	"header_title_width" numeric,
  	"header_cta_type" "payload"."enum__pages_v_blocks_careers_band_header_cta_type" DEFAULT 'internal',
  	"header_cta_new_tab" boolean,
  	"header_cta_page_id" integer,
  	"header_cta_url" varchar,
  	"header_cta_anchor" varchar,
  	"header_cta_email" varchar,
  	"header_cta_tel" varchar,
  	"header_cta_file_id" integer,
  	"header_cta_division_id" integer,
  	"header_cta_style" "payload"."enum__pages_v_blocks_careers_band_header_cta_style" DEFAULT 'ink',
  	"section_theme" "payload"."enum__pages_v_blocks_careers_band_section_theme" DEFAULT 'ink',
  	"section_spacing_top" "payload"."enum__pages_v_blocks_careers_band_section_spacing_top" DEFAULT 'none',
  	"section_spacing_bottom" "payload"."enum__pages_v_blocks_careers_band_section_spacing_bottom" DEFAULT 'none',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum__pages_v_blocks_careers_band_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum__pages_v_blocks_careers_band_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum__pages_v_blocks_careers_band_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_careers_band_locales" (
  	"header_label" varchar,
  	"header_title" varchar,
  	"header_lede" varchar,
  	"header_body" varchar,
  	"header_cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_careers_apply" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"section_theme" "payload"."enum__pages_v_blocks_careers_apply_section_theme" DEFAULT 'navy',
  	"section_spacing_top" "payload"."enum__pages_v_blocks_careers_apply_section_spacing_top" DEFAULT '150',
  	"section_spacing_bottom" "payload"."enum__pages_v_blocks_careers_apply_section_spacing_bottom" DEFAULT '150',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum__pages_v_blocks_careers_apply_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum__pages_v_blocks_careers_apply_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum__pages_v_blocks_careers_apply_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_careers_apply_locales" (
  	"label" varchar DEFAULT 'Open application',
  	"title" varchar,
  	"body" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_version_breadcrumbs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"doc_id" integer,
  	"url" varchar,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_pages_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_meta_noindex" boolean DEFAULT false,
  	"version_parent_id" integer,
  	"version_sideways" boolean,
  	"version_hide_footer_on_desktop" boolean,
  	"version_published_at" timestamp(3) with time zone,
  	"version_review_status" "payload"."enum__pages_v_version_review_status" DEFAULT 'none',
  	"version_review_note" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "payload"."enum__pages_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "payload"."enum__pages_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "payload"."_pages_v_locales" (
  	"version_title" varchar,
  	"version_meta_title" varchar,
  	"version_meta_image_id" integer,
  	"version_meta_description" varchar,
  	"version_generate_slug" boolean DEFAULT true,
  	"version_slug" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"divisions_id" integer,
  	"insights_id" integer,
  	"jobs_id" integer,
  	"projects_id" integer
  );
  
  CREATE TABLE "payload"."in_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."in_text_locales" (
  	"text" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."in_image" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"wide" boolean DEFAULT true,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."in_figure" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."in_figure_locales" (
  	"caption" varchar,
  	"credit" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."in_quote" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."in_quote_locales" (
  	"quote" varchar,
  	"name" varchar,
  	"role" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."in_stat" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"stat_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."in_stat_locales" (
  	"context" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."in_cta" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"cta_type" "payload"."enum_in_cta_cta_type" DEFAULT 'internal',
  	"cta_new_tab" boolean,
  	"cta_page_id" integer,
  	"cta_url" varchar,
  	"cta_anchor" varchar,
  	"cta_email" varchar,
  	"cta_tel" varchar,
  	"cta_file_id" integer,
  	"cta_division_id" integer,
  	"cta_style" "payload"."enum_in_cta_cta_style" DEFAULT 'ink',
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."in_cta_locales" (
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."in_gallery_images" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer
  );
  
  CREATE TABLE "payload"."in_gallery_images_locales" (
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."in_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."insights" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"type" "payload"."enum_insights_type" DEFAULT 'article',
  	"cover_id" integer,
  	"published_at" timestamp(3) with time zone,
  	"featured" boolean DEFAULT false,
  	"meta_noindex" boolean DEFAULT false,
  	"generate_slug" boolean DEFAULT true,
  	"slug" varchar,
  	"review_status" "payload"."enum_insights_review_status" DEFAULT 'none',
  	"review_note" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "payload"."enum_insights_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "payload"."insights_locales" (
  	"title" varchar,
  	"excerpt" varchar,
  	"meta_title" varchar,
  	"meta_image_id" integer,
  	"meta_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."insights_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"divisions_id" integer,
  	"insights_id" integer,
  	"jobs_id" integer,
  	"projects_id" integer,
  	"people_id" integer,
  	"sectors_id" integer
  );
  
  CREATE TABLE "payload"."_in_text_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_in_text_v_locales" (
  	"text" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_in_image_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"wide" boolean DEFAULT true,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_in_figure_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_in_figure_v_locales" (
  	"caption" varchar,
  	"credit" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_in_quote_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_in_quote_v_locales" (
  	"quote" varchar,
  	"name" varchar,
  	"role" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_in_stat_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"stat_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_in_stat_v_locales" (
  	"context" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_in_cta_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"cta_type" "payload"."enum__in_cta_v_cta_type" DEFAULT 'internal',
  	"cta_new_tab" boolean,
  	"cta_page_id" integer,
  	"cta_url" varchar,
  	"cta_anchor" varchar,
  	"cta_email" varchar,
  	"cta_tel" varchar,
  	"cta_file_id" integer,
  	"cta_division_id" integer,
  	"cta_style" "payload"."enum__in_cta_v_cta_style" DEFAULT 'ink',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_in_cta_v_locales" (
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_in_gallery_v_images" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_in_gallery_v_images_locales" (
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_in_gallery_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_insights_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_type" "payload"."enum__insights_v_version_type" DEFAULT 'article',
  	"version_cover_id" integer,
  	"version_published_at" timestamp(3) with time zone,
  	"version_featured" boolean DEFAULT false,
  	"version_meta_noindex" boolean DEFAULT false,
  	"version_generate_slug" boolean DEFAULT true,
  	"version_slug" varchar,
  	"version_review_status" "payload"."enum__insights_v_version_review_status" DEFAULT 'none',
  	"version_review_note" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "payload"."enum__insights_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "payload"."enum__insights_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "payload"."_insights_v_locales" (
  	"version_title" varchar,
  	"version_excerpt" varchar,
  	"version_meta_title" varchar,
  	"version_meta_image_id" integer,
  	"version_meta_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_insights_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"divisions_id" integer,
  	"insights_id" integer,
  	"jobs_id" integer,
  	"projects_id" integer,
  	"people_id" integer,
  	"sectors_id" integer
  );
  
  CREATE TABLE "payload"."projects" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"client_id" integer,
  	"sector_id" integer,
  	"geo_lat" numeric,
  	"geo_lng" numeric,
  	"photo_id" integer,
  	"featured" boolean DEFAULT false,
  	"case_study_id" integer,
  	"meta_noindex" boolean DEFAULT false,
  	"generate_slug" boolean DEFAULT true,
  	"slug" varchar,
  	"review_status" "payload"."enum_projects_review_status" DEFAULT 'none',
  	"review_note" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "payload"."enum_projects_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "payload"."projects_locales" (
  	"name" varchar,
  	"city" varchar,
  	"state" varchar,
  	"summary" varchar,
  	"meta_title" varchar,
  	"meta_image_id" integer,
  	"meta_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."projects_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"divisions_id" integer
  );
  
  CREATE TABLE "payload"."_projects_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_client_id" integer,
  	"version_sector_id" integer,
  	"version_geo_lat" numeric,
  	"version_geo_lng" numeric,
  	"version_photo_id" integer,
  	"version_featured" boolean DEFAULT false,
  	"version_case_study_id" integer,
  	"version_meta_noindex" boolean DEFAULT false,
  	"version_generate_slug" boolean DEFAULT true,
  	"version_slug" varchar,
  	"version_review_status" "payload"."enum__projects_v_version_review_status" DEFAULT 'none',
  	"version_review_note" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "payload"."enum__projects_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "payload"."enum__projects_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "payload"."_projects_v_locales" (
  	"version_name" varchar,
  	"version_city" varchar,
  	"version_state" varchar,
  	"version_summary" varchar,
  	"version_meta_title" varchar,
  	"version_meta_image_id" integer,
  	"version_meta_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_projects_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"divisions_id" integer
  );
  
  CREATE TABLE "payload"."downloads" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"file_id" integer,
  	"type" "payload"."enum_downloads_type" DEFAULT 'brochure',
  	"gated" boolean DEFAULT false,
  	"gate_form_id" integer,
  	"division_id" integer,
  	"review_status" "payload"."enum_downloads_review_status" DEFAULT 'none',
  	"review_note" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "payload"."enum_downloads_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "payload"."downloads_locales" (
  	"title" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_downloads_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_file_id" integer,
  	"version_type" "payload"."enum__downloads_v_version_type" DEFAULT 'brochure',
  	"version_gated" boolean DEFAULT false,
  	"version_gate_form_id" integer,
  	"version_division_id" integer,
  	"version_review_status" "payload"."enum__downloads_v_version_review_status" DEFAULT 'none',
  	"version_review_note" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "payload"."enum__downloads_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "payload"."enum__downloads_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "payload"."_downloads_v_locales" (
  	"version_title" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."divisions_more_lines" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "payload"."divisions_more_lines_locales" (
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."divisions_enquiry_emails" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"email" varchar
  );
  
  CREATE TABLE "payload"."divisions" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"card_image_id" integer,
  	"card_image_mobile_id" integer,
  	"row_image_id" integer,
  	"row_image_mobile_id" integer,
  	"pattern" "payload"."enum_divisions_pattern" DEFAULT '0',
  	"enquiry_slack_channel" varchar,
  	"page_id" integer,
  	"order" numeric DEFAULT 0,
  	"generate_slug" boolean DEFAULT true,
  	"slug" varchar,
  	"review_status" "payload"."enum_divisions_review_status" DEFAULT 'none',
  	"review_note" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "payload"."enum_divisions_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "payload"."divisions_locales" (
  	"name" varchar,
  	"short_name" varchar,
  	"card_line" varchar,
  	"card_link_label" varchar,
  	"row_line" varchar,
  	"row_link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_divisions_v_version_more_lines" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_divisions_v_version_more_lines_locales" (
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_divisions_v_version_enquiry_emails" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"email" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_divisions_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_card_image_id" integer,
  	"version_card_image_mobile_id" integer,
  	"version_row_image_id" integer,
  	"version_row_image_mobile_id" integer,
  	"version_pattern" "payload"."enum__divisions_v_version_pattern" DEFAULT '0',
  	"version_enquiry_slack_channel" varchar,
  	"version_page_id" integer,
  	"version_order" numeric DEFAULT 0,
  	"version_generate_slug" boolean DEFAULT true,
  	"version_slug" varchar,
  	"version_review_status" "payload"."enum__divisions_v_version_review_status" DEFAULT 'none',
  	"version_review_note" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "payload"."enum__divisions_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "payload"."enum__divisions_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "payload"."_divisions_v_locales" (
  	"version_name" varchar,
  	"version_short_name" varchar,
  	"version_card_line" varchar,
  	"version_card_link_label" varchar,
  	"version_row_line" varchar,
  	"version_row_link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."stats" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"group" "payload"."enum_stats_group" DEFAULT 'Other',
  	"countable" boolean DEFAULT true,
  	"source_note" varchar,
  	"last_verified" timestamp(3) with time zone,
  	"review_status" "payload"."enum_stats_review_status" DEFAULT 'none',
  	"review_note" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "payload"."enum_stats_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "payload"."stats_locales" (
  	"value" varchar,
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_stats_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_key" varchar,
  	"version_group" "payload"."enum__stats_v_version_group" DEFAULT 'Other',
  	"version_countable" boolean DEFAULT true,
  	"version_source_note" varchar,
  	"version_last_verified" timestamp(3) with time zone,
  	"version_review_status" "payload"."enum__stats_v_version_review_status" DEFAULT 'none',
  	"version_review_note" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "payload"."enum__stats_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "payload"."enum__stats_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "payload"."_stats_v_locales" (
  	"version_value" varchar,
  	"version_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."people" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"division_id" integer,
  	"portrait_id" integer,
  	"linkedin" varchar,
  	"order" numeric DEFAULT 0,
  	"review_status" "payload"."enum_people_review_status" DEFAULT 'none',
  	"review_note" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "payload"."enum_people_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "payload"."people_locales" (
  	"name" varchar,
  	"title" varchar,
  	"group" varchar,
  	"bio" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_people_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_division_id" integer,
  	"version_portrait_id" integer,
  	"version_linkedin" varchar,
  	"version_order" numeric DEFAULT 0,
  	"version_review_status" "payload"."enum__people_v_version_review_status" DEFAULT 'none',
  	"version_review_note" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "payload"."enum__people_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "payload"."enum__people_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "payload"."_people_v_locales" (
  	"version_name" varchar,
  	"version_title" varchar,
  	"version_group" varchar,
  	"version_bio" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."milestones" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"year" varchar,
  	"order" numeric DEFAULT 0,
  	"review_status" "payload"."enum_milestones_review_status" DEFAULT 'none',
  	"review_note" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "payload"."enum_milestones_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "payload"."milestones_locales" (
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_milestones_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_year" varchar,
  	"version_order" numeric DEFAULT 0,
  	"version_review_status" "payload"."enum__milestones_v_version_review_status" DEFAULT 'none',
  	"version_review_note" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "payload"."enum__milestones_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "payload"."enum__milestones_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "payload"."_milestones_v_locales" (
  	"version_text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."sectors" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" numeric DEFAULT 0,
  	"generate_slug" boolean DEFAULT true,
  	"slug" varchar,
  	"review_status" "payload"."enum_sectors_review_status" DEFAULT 'none',
  	"review_note" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "payload"."enum_sectors_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "payload"."sectors_locales" (
  	"name" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_sectors_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_order" numeric DEFAULT 0,
  	"version_generate_slug" boolean DEFAULT true,
  	"version_slug" varchar,
  	"version_review_status" "payload"."enum__sectors_v_version_review_status" DEFAULT 'none',
  	"version_review_note" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "payload"."enum__sectors_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "payload"."enum__sectors_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "payload"."_sectors_v_locales" (
  	"version_name" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."clients" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"logo_id" integer,
  	"sector_id" integer,
  	"show_on_home" boolean DEFAULT false,
  	"order" numeric DEFAULT 0,
  	"review_status" "payload"."enum_clients_review_status" DEFAULT 'none',
  	"review_note" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "payload"."enum_clients_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "payload"."clients_locales" (
  	"name" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_clients_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_logo_id" integer,
  	"version_sector_id" integer,
  	"version_show_on_home" boolean DEFAULT false,
  	"version_order" numeric DEFAULT 0,
  	"version_review_status" "payload"."enum__clients_v_version_review_status" DEFAULT 'none',
  	"version_review_note" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "payload"."enum__clients_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "payload"."enum__clients_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "payload"."_clients_v_locales" (
  	"version_name" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."jobs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"division_id" integer,
  	"type" "payload"."enum_jobs_type" DEFAULT 'full-time',
  	"openings" numeric DEFAULT 1,
  	"status" "payload"."enum_jobs_status" DEFAULT 'draft',
  	"closing_date" timestamp(3) with time zone,
  	"meta_noindex" boolean DEFAULT false,
  	"generate_slug" boolean DEFAULT true,
  	"slug" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload"."jobs_locales" (
  	"title" varchar NOT NULL,
  	"city" varchar,
  	"experience" varchar,
  	"description" jsonb,
  	"meta_title" varchar,
  	"meta_image_id" integer,
  	"meta_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."applications_notes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"note" varchar NOT NULL,
  	"author_id" integer,
  	"at" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload"."applications" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"job_id" integer,
  	"name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"phone" varchar,
  	"city" varchar,
  	"current_role" varchar,
  	"cv_id" integer,
  	"cover_note" varchar,
  	"consent" boolean DEFAULT false NOT NULL,
  	"consent_at" timestamp(3) with time zone,
  	"consent_ip" varchar,
  	"locale" "payload"."enum_applications_locale",
  	"status" "payload"."enum_applications_status" DEFAULT 'new',
  	"assignee_id" integer,
  	"utm_source" varchar,
  	"utm_medium" varchar,
  	"utm_campaign" varchar,
  	"utm_term" varchar,
  	"utm_content" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload"."leads_notes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"note" varchar NOT NULL,
  	"author_id" integer,
  	"at" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload"."leads" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"company" varchar,
  	"email" varchar NOT NULL,
  	"phone" varchar,
  	"message" varchar,
  	"source_form_id" integer,
  	"download_id" integer,
  	"page_url" varchar,
  	"landing_page" varchar,
  	"referrer" varchar,
  	"utm_source" varchar,
  	"utm_medium" varchar,
  	"utm_campaign" varchar,
  	"utm_term" varchar,
  	"utm_content" varchar,
  	"answers" jsonb,
  	"consent_given" boolean,
  	"consent_at" timestamp(3) with time zone,
  	"consent_ip" varchar,
  	"status" "payload"."enum_leads_status" DEFAULT 'new',
  	"assignee_id" integer,
  	"division_id" integer,
  	"source" varchar,
  	"locale" "payload"."enum_leads_locale",
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload"."media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"credit" varchar,
  	"prefix" varchar DEFAULT '',
  	"_objectkey" varchar,
  	"folder_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_thumbnail_url" varchar,
  	"sizes_thumbnail_width" numeric,
  	"sizes_thumbnail_height" numeric,
  	"sizes_thumbnail_mime_type" varchar,
  	"sizes_thumbnail_filesize" numeric,
  	"sizes_thumbnail_filename" varchar,
  	"sizes_w390_url" varchar,
  	"sizes_w390_width" numeric,
  	"sizes_w390_height" numeric,
  	"sizes_w390_mime_type" varchar,
  	"sizes_w390_filesize" numeric,
  	"sizes_w390_filename" varchar,
  	"sizes_w768_url" varchar,
  	"sizes_w768_width" numeric,
  	"sizes_w768_height" numeric,
  	"sizes_w768_mime_type" varchar,
  	"sizes_w768_filesize" numeric,
  	"sizes_w768_filename" varchar,
  	"sizes_w1440_url" varchar,
  	"sizes_w1440_width" numeric,
  	"sizes_w1440_height" numeric,
  	"sizes_w1440_mime_type" varchar,
  	"sizes_w1440_filesize" numeric,
  	"sizes_w1440_filename" varchar,
  	"sizes_w2016_url" varchar,
  	"sizes_w2016_width" numeric,
  	"sizes_w2016_height" numeric,
  	"sizes_w2016_mime_type" varchar,
  	"sizes_w2016_filesize" numeric,
  	"sizes_w2016_filename" varchar,
  	"sizes_og_url" varchar,
  	"sizes_og_width" numeric,
  	"sizes_og_height" numeric,
  	"sizes_og_mime_type" varchar,
  	"sizes_og_filesize" numeric,
  	"sizes_og_filename" varchar
  );
  
  CREATE TABLE "payload"."media_locales" (
  	"alt" varchar NOT NULL,
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."private_files" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"owner_id" integer,
  	"prefix" varchar DEFAULT '',
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "payload"."download_files" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"prefix" varchar DEFAULT 'downloads',
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "payload"."users_roles" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "payload"."enum_users_roles",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "payload"."users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "payload"."users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"tours_seen" jsonb,
  	"active" boolean DEFAULT true,
  	"sub" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload"."users_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"divisions_id" integer
  );
  
  CREATE TABLE "payload"."audit_logs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"action" "payload"."enum_audit_logs_action" NOT NULL,
  	"entity" varchar NOT NULL,
  	"doc_id" varchar,
  	"summary" varchar,
  	"user_id" integer,
  	"ip" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload"."webhooks_events" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "payload"."enum_webhooks_events",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "payload"."webhooks" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"url" varchar NOT NULL,
  	"secret" varchar NOT NULL,
  	"active" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload"."review_notes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"page_id" integer NOT NULL,
  	"section" varchar,
  	"body" varchar NOT NULL,
  	"author_id" integer,
  	"resolved" boolean DEFAULT false,
  	"resolved_by_id" integer,
  	"resolved_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload"."redirects" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"from" varchar NOT NULL,
  	"to_type" "payload"."enum_redirects_to_type" DEFAULT 'reference',
  	"to_url" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload"."redirects_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer
  );
  
  CREATE TABLE "payload"."forms_blocks_checkbox" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"width" numeric,
  	"required" boolean,
  	"default_value" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."forms_blocks_checkbox_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."forms_blocks_country" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"width" numeric,
  	"required" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."forms_blocks_country_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."forms_blocks_email" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"width" numeric,
  	"required" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."forms_blocks_email_locales" (
  	"label" varchar,
  	"placeholder" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."forms_blocks_message" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."forms_blocks_message_locales" (
  	"message" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."forms_blocks_number" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"width" numeric,
  	"default_value" numeric,
  	"required" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."forms_blocks_number_locales" (
  	"label" varchar,
  	"placeholder" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."forms_blocks_select_options" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."forms_blocks_select_options_locales" (
  	"label" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."forms_blocks_select" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"width" numeric,
  	"required" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."forms_blocks_select_locales" (
  	"label" varchar,
  	"default_value" varchar,
  	"placeholder" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."forms_blocks_state" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"width" numeric,
  	"required" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."forms_blocks_state_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."forms_blocks_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"width" numeric,
  	"required" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."forms_blocks_text_locales" (
  	"label" varchar,
  	"default_value" varchar,
  	"placeholder" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."forms_blocks_textarea" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"width" numeric,
  	"required" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."forms_blocks_textarea_locales" (
  	"label" varchar,
  	"default_value" varchar,
  	"placeholder" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."forms_blocks_consent" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar DEFAULT 'consent' NOT NULL,
  	"width" numeric DEFAULT 100,
  	"page_id" integer NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."forms_blocks_consent_locales" (
  	"label" varchar DEFAULT 'I agree that my details may be used to answer this enquiry, as described in the {privacy}.' NOT NULL,
  	"link_label" varchar DEFAULT 'privacy notice' NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."forms_routing_rules" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"option" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."forms" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"confirmation_type" "payload"."enum_forms_confirmation_type" DEFAULT 'message',
  	"redirect_url" varchar,
  	"auto_reply_enabled" boolean DEFAULT true,
  	"turnstile" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload"."forms_locales" (
  	"submit_button_label" varchar,
  	"confirmation_message" jsonb,
  	"auto_reply_subject" varchar DEFAULT 'We have received your enquiry',
  	"auto_reply_body" varchar DEFAULT 'Dear {name},
  
  Thank you for writing to {site}. Your enquiry has reached the right team, and they will be in touch shortly.
  
  {site}',
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."forms_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "payload"."form_submissions_submission_data" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"field" varchar NOT NULL,
  	"value" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."form_submissions" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"form_id" integer NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload"."search" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"priority" numeric,
  	"kind" varchar,
  	"slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload"."search_locales" (
  	"title" varchar,
  	"excerpt" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."search_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"insights_id" integer,
  	"jobs_id" integer,
  	"projects_id" integer
  );
  
  CREATE TABLE "payload"."payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload"."payload_jobs_log" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"executed_at" timestamp(3) with time zone NOT NULL,
  	"completed_at" timestamp(3) with time zone NOT NULL,
  	"task_slug" "payload"."enum_payload_jobs_log_task_slug" NOT NULL,
  	"task_i_d" varchar NOT NULL,
  	"input" jsonb,
  	"output" jsonb,
  	"state" "payload"."enum_payload_jobs_log_state" NOT NULL,
  	"error" jsonb
  );
  
  CREATE TABLE "payload"."payload_jobs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"input" jsonb,
  	"completed_at" timestamp(3) with time zone,
  	"total_tried" numeric DEFAULT 0,
  	"has_error" boolean DEFAULT false,
  	"error" jsonb,
  	"task_slug" "payload"."enum_payload_jobs_task_slug",
  	"queue" varchar DEFAULT 'default',
  	"wait_until" timestamp(3) with time zone,
  	"processing" boolean DEFAULT false,
  	"meta" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload"."payload_folders_folder_type" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "payload"."enum_payload_folders_folder_type",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "payload"."payload_folders" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"folder_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload"."payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload"."payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"insights_id" integer,
  	"projects_id" integer,
  	"downloads_id" integer,
  	"divisions_id" integer,
  	"stats_id" integer,
  	"people_id" integer,
  	"milestones_id" integer,
  	"sectors_id" integer,
  	"clients_id" integer,
  	"jobs_id" integer,
  	"applications_id" integer,
  	"leads_id" integer,
  	"media_id" integer,
  	"private_files_id" integer,
  	"download_files_id" integer,
  	"users_id" integer,
  	"audit_logs_id" integer,
  	"webhooks_id" integer,
  	"redirects_id" integer,
  	"forms_id" integer,
  	"form_submissions_id" integer,
  	"search_id" integer,
  	"payload_folders_id" integer
  );
  
  CREATE TABLE "payload"."payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload"."payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload"."payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload"."header_items_children" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"sub" boolean,
  	"link_type" "payload"."enum_header_items_children_link_type" DEFAULT 'internal',
  	"link_new_tab" boolean,
  	"link_page_id" integer,
  	"link_url" varchar,
  	"link_anchor" varchar,
  	"link_email" varchar,
  	"link_tel" varchar,
  	"link_file_id" integer,
  	"link_division_id" integer
  );
  
  CREATE TABLE "payload"."header_items_children_locales" (
  	"label" varchar,
  	"mobile_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."header_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"kind" "payload"."enum_header_items_kind" DEFAULT 'link',
  	"link_type" "payload"."enum_header_items_link_type" DEFAULT 'internal',
  	"link_new_tab" boolean,
  	"link_page_id" integer,
  	"link_url" varchar,
  	"link_anchor" varchar,
  	"link_email" varchar,
  	"link_tel" varchar,
  	"link_file_id" integer,
  	"link_division_id" integer
  );
  
  CREATE TABLE "payload"."header_items_locales" (
  	"label" varchar,
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."header" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"cta_type" "payload"."enum_header_cta_type" DEFAULT 'external',
  	"cta_new_tab" boolean,
  	"cta_page_id" integer,
  	"cta_url" varchar DEFAULT '/contact',
  	"cta_anchor" varchar,
  	"cta_email" varchar,
  	"cta_tel" varchar,
  	"cta_file_id" integer,
  	"cta_division_id" integer,
  	"review_status" "payload"."enum_header_review_status" DEFAULT 'none',
  	"review_note" varchar,
  	"_status" "payload"."enum_header_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload"."header_locales" (
  	"cta_label" varchar DEFAULT 'Enquire',
  	"mobile_address" varchar DEFAULT 'A-301, Neelam Centre, Hind Cycle Marg, Worli, Mumbai 400030, India',
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."header_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"divisions_id" integer,
  	"insights_id" integer,
  	"jobs_id" integer,
  	"projects_id" integer
  );
  
  CREATE TABLE "payload"."_header_v_version_items_children" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"sub" boolean,
  	"link_type" "payload"."enum__header_v_version_items_children_link_type" DEFAULT 'internal',
  	"link_new_tab" boolean,
  	"link_page_id" integer,
  	"link_url" varchar,
  	"link_anchor" varchar,
  	"link_email" varchar,
  	"link_tel" varchar,
  	"link_file_id" integer,
  	"link_division_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_header_v_version_items_children_locales" (
  	"label" varchar,
  	"mobile_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_header_v_version_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"kind" "payload"."enum__header_v_version_items_kind" DEFAULT 'link',
  	"link_type" "payload"."enum__header_v_version_items_link_type" DEFAULT 'internal',
  	"link_new_tab" boolean,
  	"link_page_id" integer,
  	"link_url" varchar,
  	"link_anchor" varchar,
  	"link_email" varchar,
  	"link_tel" varchar,
  	"link_file_id" integer,
  	"link_division_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_header_v_version_items_locales" (
  	"label" varchar,
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_header_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_cta_type" "payload"."enum__header_v_version_cta_type" DEFAULT 'external',
  	"version_cta_new_tab" boolean,
  	"version_cta_page_id" integer,
  	"version_cta_url" varchar DEFAULT '/contact',
  	"version_cta_anchor" varchar,
  	"version_cta_email" varchar,
  	"version_cta_tel" varchar,
  	"version_cta_file_id" integer,
  	"version_cta_division_id" integer,
  	"version_review_status" "payload"."enum__header_v_version_review_status" DEFAULT 'none',
  	"version_review_note" varchar,
  	"version__status" "payload"."enum__header_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "payload"."enum__header_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "payload"."_header_v_locales" (
  	"version_cta_label" varchar DEFAULT 'Enquire',
  	"version_mobile_address" varchar DEFAULT 'A-301, Neelam Centre, Hind Cycle Marg, Worli, Mumbai 400030, India',
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_header_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"divisions_id" integer,
  	"insights_id" integer,
  	"jobs_id" integer,
  	"projects_id" integer
  );
  
  CREATE TABLE "payload"."footer_columns_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "payload"."enum_footer_columns_links_link_type" DEFAULT 'internal',
  	"link_new_tab" boolean,
  	"link_page_id" integer,
  	"link_url" varchar,
  	"link_anchor" varchar,
  	"link_email" varchar,
  	"link_tel" varchar,
  	"link_file_id" integer,
  	"link_division_id" integer
  );
  
  CREATE TABLE "payload"."footer_columns_links_locales" (
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."footer_columns" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "payload"."footer_social_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"url" varchar
  );
  
  CREATE TABLE "payload"."footer_legal" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "payload"."enum_footer_legal_link_type" DEFAULT 'internal',
  	"link_new_tab" boolean,
  	"link_page_id" integer,
  	"link_url" varchar,
  	"link_anchor" varchar,
  	"link_email" varchar,
  	"link_tel" varchar,
  	"link_file_id" integer,
  	"link_division_id" integer
  );
  
  CREATE TABLE "payload"."footer_legal_locales" (
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."footer" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"show_wordmark" boolean DEFAULT true,
  	"review_status" "payload"."enum_footer_review_status" DEFAULT 'none',
  	"review_note" varchar,
  	"_status" "payload"."enum_footer_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload"."footer_locales" (
  	"tagline" varchar DEFAULT 'Further Together',
  	"office_label" varchar DEFAULT 'Office',
  	"office_address" varchar DEFAULT 'A-301, Neelam Centre, Hind Cycle Marg, Worli, Mumbai 400030, India',
  	"social_label" varchar DEFAULT 'Follow',
  	"copyright" varchar DEFAULT '© {year} {site}',
  	"signature" varchar DEFAULT '{site} · Further Together',
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."footer_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"divisions_id" integer,
  	"insights_id" integer,
  	"jobs_id" integer,
  	"projects_id" integer
  );
  
  CREATE TABLE "payload"."_footer_v_version_columns_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "payload"."enum__footer_v_version_columns_links_link_type" DEFAULT 'internal',
  	"link_new_tab" boolean,
  	"link_page_id" integer,
  	"link_url" varchar,
  	"link_anchor" varchar,
  	"link_email" varchar,
  	"link_tel" varchar,
  	"link_file_id" integer,
  	"link_division_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_footer_v_version_columns_links_locales" (
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_footer_v_version_columns" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_footer_v_version_social_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_footer_v_version_legal" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "payload"."enum__footer_v_version_legal_link_type" DEFAULT 'internal',
  	"link_new_tab" boolean,
  	"link_page_id" integer,
  	"link_url" varchar,
  	"link_anchor" varchar,
  	"link_email" varchar,
  	"link_tel" varchar,
  	"link_file_id" integer,
  	"link_division_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_footer_v_version_legal_locales" (
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_footer_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_show_wordmark" boolean DEFAULT true,
  	"version_review_status" "payload"."enum__footer_v_version_review_status" DEFAULT 'none',
  	"version_review_note" varchar,
  	"version__status" "payload"."enum__footer_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "payload"."enum__footer_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "payload"."_footer_v_locales" (
  	"version_tagline" varchar DEFAULT 'Further Together',
  	"version_office_label" varchar DEFAULT 'Office',
  	"version_office_address" varchar DEFAULT 'A-301, Neelam Centre, Hind Cycle Marg, Worli, Mumbai 400030, India',
  	"version_social_label" varchar DEFAULT 'Follow',
  	"version_copyright" varchar DEFAULT '© {year} {site}',
  	"version_signature" varchar DEFAULT '{site} · Further Together',
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_footer_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"divisions_id" integer,
  	"insights_id" integer,
  	"jobs_id" integer,
  	"projects_id" integer
  );
  
  CREATE TABLE "payload"."site_settings_contact_emails" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."site_settings_contact_emails_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."site_settings_contact_phones" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"number" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."site_settings_contact_phones_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."site_settings_motion_disabled" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "payload"."enum_site_settings_motion_disabled",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "payload"."site_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"contact_postal_street_address" varchar DEFAULT 'A-301, Neelam Centre, Hind Cycle Marg, Worli',
  	"contact_postal_locality" varchar DEFAULT 'Mumbai',
  	"contact_postal_region" varchar DEFAULT 'Maharashtra',
  	"contact_postal_postal_code" varchar DEFAULT '400030',
  	"contact_postal_country" varchar DEFAULT 'IN',
  	"seo_og_image_id" integer,
  	"analytics_ga4_id" varchar,
  	"analytics_clarity_id" varchar,
  	"privacy_page_id" integer,
  	"turnstile_site_key" varchar,
  	"motion_tier" "payload"."enum_site_settings_motion_tier" DEFAULT 'auto',
  	"snap" boolean DEFAULT false,
  	"maintenance_enabled" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload"."site_settings_locales" (
  	"site_name" varchar DEFAULT 'SILA Properties' NOT NULL,
  	"contact_address" varchar,
  	"seo_description" varchar,
  	"maintenance_message" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."ui_strings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"review_status" "payload"."enum_ui_strings_review_status" DEFAULT 'none',
  	"review_note" varchar,
  	"_status" "payload"."enum_ui_strings_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload"."ui_strings_locales" (
  	"nav_menu" varchar DEFAULT 'Menu',
  	"nav_close" varchar DEFAULT 'Close',
  	"nav_home" varchar DEFAULT 'Home',
  	"nav_home_link" varchar DEFAULT '{site} home',
  	"nav_site" varchar DEFAULT 'Site',
  	"nav_primary" varchar DEFAULT 'Primary',
  	"nav_mobile" varchar DEFAULT 'Mobile',
  	"nav_skip_link" varchar DEFAULT 'Skip to content',
  	"footer_links" varchar DEFAULT 'Footer',
  	"footer_social" varchar DEFAULT 'Social',
  	"scroll_nudge" varchar DEFAULT 'Scroll',
  	"scroll_sections" varchar DEFAULT 'Sections',
  	"people_portrait_to_come" varchar DEFAULT 'Portrait to come',
  	"people_previous" varchar DEFAULT 'Previous leaders',
  	"people_next" varchar DEFAULT 'Next leaders',
  	"people_range" varchar DEFAULT '{from} to {to} of {total}',
  	"people_slider" varchar DEFAULT 'Leadership team, scroll sideways',
  	"forms_submit" varchar DEFAULT 'Submit',
  	"forms_sending" varchar DEFAULT 'Sending…',
  	"forms_send_another" varchar DEFAULT 'Send another',
  	"forms_choose_division" varchar DEFAULT 'Choose a division',
  	"forms_name_required" varchar DEFAULT 'Add your name so we know who to reply to.',
  	"forms_email_invalid" varchar DEFAULT 'Check the email address, it looks incomplete.',
  	"forms_thanks" varchar DEFAULT 'Thank you, {name}. The right team will be in touch.',
  	"forms_error" varchar DEFAULT 'Something went wrong. Please try again.',
  	"forms_required" varchar DEFAULT 'Please fill this in.',
  	"forms_option_invalid" varchar DEFAULT 'Please choose one of the options.',
  	"forms_number_invalid" varchar DEFAULT 'Please enter a number.',
  	"forms_too_long" varchar DEFAULT 'That’s longer than this field takes.',
  	"forms_consent_required" varchar DEFAULT 'Please agree to the privacy notice so we can reply.',
  	"forms_too_many" varchar DEFAULT 'Too many messages from here. Please try again in a few minutes.',
  	"forms_bot_check" varchar DEFAULT 'We couldn’t confirm the message came from a person. Please try again.',
  	"forms_honeypot" varchar DEFAULT 'Leave this field empty',
  	"forms_download_ready" varchar DEFAULT 'Your download is ready.',
  	"forms_download" varchar DEFAULT 'Download',
  	"forms_enquiry_label" varchar DEFAULT 'Enquiry form',
  	"forms_enquiry_body" varchar DEFAULT 'Tell us about your requirement and the right team will be in touch.',
  	"projects_filters" varchar DEFAULT 'Filter projects',
  	"projects_sector" varchar DEFAULT 'Sector',
  	"projects_city" varchar DEFAULT 'City',
  	"projects_division" varchar DEFAULT 'Division',
  	"projects_all_sectors" varchar DEFAULT 'All sectors',
  	"projects_all_cities" varchar DEFAULT 'All cities',
  	"projects_all_divisions" varchar DEFAULT 'All divisions',
  	"projects_clear" varchar DEFAULT 'Clear filters',
  	"projects_count" varchar DEFAULT '{count} of {total} projects',
  	"projects_no_match" varchar DEFAULT 'No projects match these filters.',
  	"projects_map" varchar DEFAULT 'Project map',
  	"projects_map_city" varchar DEFAULT 'Projects in {city}: {count}',
  	"projects_all_projects" varchar DEFAULT 'All projects',
  	"projects_client" varchar DEFAULT 'Client',
  	"projects_location" varchar DEFAULT 'Location',
  	"projects_services" varchar DEFAULT 'Services delivered',
  	"projects_case_study" varchar DEFAULT 'Case study',
  	"not_found_label" varchar DEFAULT 'Error 404',
  	"not_found_title" varchar DEFAULT 'THIS PAGE MOVED ON.',
  	"not_found_body" varchar DEFAULT 'The page you were looking for isn’t here. It may have moved, or the link may be out of date.',
  	"not_found_link" varchar DEFAULT 'Back to the home page',
  	"general_read_more" varchar DEFAULT 'Read more',
  	"general_search" varchar DEFAULT 'Search',
  	"general_no_results" varchar DEFAULT 'Nothing matches that yet.',
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_ui_strings_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_review_status" "payload"."enum__ui_strings_v_version_review_status" DEFAULT 'none',
  	"version_review_note" varchar,
  	"version__status" "payload"."enum__ui_strings_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "payload"."enum__ui_strings_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "payload"."_ui_strings_v_locales" (
  	"version_nav_menu" varchar DEFAULT 'Menu',
  	"version_nav_close" varchar DEFAULT 'Close',
  	"version_nav_home" varchar DEFAULT 'Home',
  	"version_nav_home_link" varchar DEFAULT '{site} home',
  	"version_nav_site" varchar DEFAULT 'Site',
  	"version_nav_primary" varchar DEFAULT 'Primary',
  	"version_nav_mobile" varchar DEFAULT 'Mobile',
  	"version_nav_skip_link" varchar DEFAULT 'Skip to content',
  	"version_footer_links" varchar DEFAULT 'Footer',
  	"version_footer_social" varchar DEFAULT 'Social',
  	"version_scroll_nudge" varchar DEFAULT 'Scroll',
  	"version_scroll_sections" varchar DEFAULT 'Sections',
  	"version_people_portrait_to_come" varchar DEFAULT 'Portrait to come',
  	"version_people_previous" varchar DEFAULT 'Previous leaders',
  	"version_people_next" varchar DEFAULT 'Next leaders',
  	"version_people_range" varchar DEFAULT '{from} to {to} of {total}',
  	"version_people_slider" varchar DEFAULT 'Leadership team, scroll sideways',
  	"version_forms_submit" varchar DEFAULT 'Submit',
  	"version_forms_sending" varchar DEFAULT 'Sending…',
  	"version_forms_send_another" varchar DEFAULT 'Send another',
  	"version_forms_choose_division" varchar DEFAULT 'Choose a division',
  	"version_forms_name_required" varchar DEFAULT 'Add your name so we know who to reply to.',
  	"version_forms_email_invalid" varchar DEFAULT 'Check the email address, it looks incomplete.',
  	"version_forms_thanks" varchar DEFAULT 'Thank you, {name}. The right team will be in touch.',
  	"version_forms_error" varchar DEFAULT 'Something went wrong. Please try again.',
  	"version_forms_required" varchar DEFAULT 'Please fill this in.',
  	"version_forms_option_invalid" varchar DEFAULT 'Please choose one of the options.',
  	"version_forms_number_invalid" varchar DEFAULT 'Please enter a number.',
  	"version_forms_too_long" varchar DEFAULT 'That’s longer than this field takes.',
  	"version_forms_consent_required" varchar DEFAULT 'Please agree to the privacy notice so we can reply.',
  	"version_forms_too_many" varchar DEFAULT 'Too many messages from here. Please try again in a few minutes.',
  	"version_forms_bot_check" varchar DEFAULT 'We couldn’t confirm the message came from a person. Please try again.',
  	"version_forms_honeypot" varchar DEFAULT 'Leave this field empty',
  	"version_forms_download_ready" varchar DEFAULT 'Your download is ready.',
  	"version_forms_download" varchar DEFAULT 'Download',
  	"version_forms_enquiry_label" varchar DEFAULT 'Enquiry form',
  	"version_forms_enquiry_body" varchar DEFAULT 'Tell us about your requirement and the right team will be in touch.',
  	"version_projects_filters" varchar DEFAULT 'Filter projects',
  	"version_projects_sector" varchar DEFAULT 'Sector',
  	"version_projects_city" varchar DEFAULT 'City',
  	"version_projects_division" varchar DEFAULT 'Division',
  	"version_projects_all_sectors" varchar DEFAULT 'All sectors',
  	"version_projects_all_cities" varchar DEFAULT 'All cities',
  	"version_projects_all_divisions" varchar DEFAULT 'All divisions',
  	"version_projects_clear" varchar DEFAULT 'Clear filters',
  	"version_projects_count" varchar DEFAULT '{count} of {total} projects',
  	"version_projects_no_match" varchar DEFAULT 'No projects match these filters.',
  	"version_projects_map" varchar DEFAULT 'Project map',
  	"version_projects_map_city" varchar DEFAULT 'Projects in {city}: {count}',
  	"version_projects_all_projects" varchar DEFAULT 'All projects',
  	"version_projects_client" varchar DEFAULT 'Client',
  	"version_projects_location" varchar DEFAULT 'Location',
  	"version_projects_services" varchar DEFAULT 'Services delivered',
  	"version_projects_case_study" varchar DEFAULT 'Case study',
  	"version_not_found_label" varchar DEFAULT 'Error 404',
  	"version_not_found_title" varchar DEFAULT 'THIS PAGE MOVED ON.',
  	"version_not_found_body" varchar DEFAULT 'The page you were looking for isn’t here. It may have moved, or the link may be out of date.',
  	"version_not_found_link" varchar DEFAULT 'Back to the home page',
  	"version_general_read_more" varchar DEFAULT 'Read more',
  	"version_general_search" varchar DEFAULT 'Search',
  	"version_general_no_results" varchar DEFAULT 'Nothing matches that yet.',
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."module_strings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"review_status" "payload"."enum_module_strings_review_status" DEFAULT 'none',
  	"review_note" varchar,
  	"_status" "payload"."enum_module_strings_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload"."module_strings_locales" (
  	"careers_filter_division" varchar DEFAULT 'Division',
  	"careers_filter_city" varchar DEFAULT 'City',
  	"careers_filter_type" varchar DEFAULT 'Type',
  	"careers_all_divisions" varchar DEFAULT 'All divisions',
  	"careers_all_cities" varchar DEFAULT 'All cities',
  	"careers_all_types" varchar DEFAULT 'All types',
  	"careers_full_time" varchar DEFAULT 'Full time',
  	"careers_contract" varchar DEFAULT 'Contract',
  	"careers_internship" varchar DEFAULT 'Internship',
  	"careers_no_match" varchar DEFAULT 'No roles match these filters.',
  	"careers_view_role" varchar DEFAULT 'View role',
  	"careers_experience" varchar DEFAULT 'Experience',
  	"careers_openings" varchar DEFAULT 'Openings',
  	"careers_closes" varchar DEFAULT 'Apply by {date}',
  	"careers_all_roles" varchar DEFAULT 'All roles',
  	"careers_apply_label" varchar DEFAULT 'Apply',
  	"careers_apply_title" varchar DEFAULT 'APPLY FOR THIS ROLE.',
  	"careers_apply_lede" varchar DEFAULT 'Tell us about yourself and attach your CV. We read every application.',
  	"careers_name" varchar DEFAULT 'Name',
  	"careers_name_placeholder" varchar DEFAULT 'Your name',
  	"careers_email" varchar DEFAULT 'Email',
  	"careers_email_placeholder" varchar DEFAULT 'name@email.com',
  	"careers_phone" varchar DEFAULT 'Phone',
  	"careers_phone_placeholder" varchar DEFAULT '+91',
  	"careers_city" varchar DEFAULT 'City',
  	"careers_city_placeholder" varchar DEFAULT 'Where you live',
  	"careers_current_role" varchar DEFAULT 'Current role',
  	"careers_current_role_placeholder" varchar DEFAULT 'Your role and employer',
  	"careers_cv" varchar DEFAULT 'CV',
  	"careers_cv_placeholder" varchar DEFAULT 'Attach your CV',
  	"careers_cv_hint" varchar DEFAULT 'PDF or DOCX, up to 5 MB.',
  	"careers_cover_note" varchar DEFAULT 'Cover note',
  	"careers_cover_note_placeholder" varchar DEFAULT 'Anything you would like us to know',
  	"careers_consent" varchar DEFAULT 'I agree that my details and CV may be used to consider my application, as described in the {privacy}.',
  	"careers_privacy_link" varchar DEFAULT 'privacy notice',
  	"careers_submit" varchar DEFAULT 'Send Application',
  	"careers_cv_required" varchar DEFAULT 'Please attach your CV.',
  	"careers_cv_type" varchar DEFAULT 'Please attach a PDF or a Word (DOCX) file.',
  	"careers_cv_size" varchar DEFAULT 'Please attach a file of 5 MB or less.',
  	"careers_job_closed" varchar DEFAULT 'This role has closed. Please look at the other open roles.',
  	"careers_thanks" varchar DEFAULT 'Thank you, {name}. We have received your application.',
  	"careers_confirmation_subject" varchar DEFAULT 'Your application to {site}',
  	"careers_confirmation_body" varchar DEFAULT 'Dear {name},
  
  Thank you for applying for {job}. We have received your application, and our team will be in touch if your profile matches the role.
  
  {site}',
  	"careers_open_application" varchar DEFAULT 'an open application',
  	"insights_tabs" varchar DEFAULT 'Insight types',
  	"insights_all" varchar DEFAULT 'All',
  	"insights_articles" varchar DEFAULT 'Articles',
  	"insights_case_studies" varchar DEFAULT 'Case studies',
  	"insights_press" varchar DEFAULT 'Press',
  	"insights_reports" varchar DEFAULT 'Reports',
  	"insights_article" varchar DEFAULT 'Article',
  	"insights_case_study" varchar DEFAULT 'Case study',
  	"insights_press_item" varchar DEFAULT 'Press',
  	"insights_report" varchar DEFAULT 'Report',
  	"insights_featured" varchar DEFAULT 'Featured',
  	"insights_read" varchar DEFAULT 'Read',
  	"insights_related" varchar DEFAULT 'Related insights',
  	"insights_all_insights" varchar DEFAULT 'All insights',
  	"insights_none_of_kind" varchar DEFAULT 'Nothing of this kind yet.',
  	"search_label" varchar DEFAULT 'Search',
  	"search_title" varchar DEFAULT 'SEARCH THE SITE.',
  	"search_field" varchar DEFAULT 'Search for',
  	"search_placeholder" varchar DEFAULT 'What are you looking for?',
  	"search_submit" varchar DEFAULT 'Search',
  	"search_one" varchar DEFAULT '1 result for “{q}”',
  	"search_many" varchar DEFAULT '{count} results for “{q}”',
  	"search_none" varchar DEFAULT 'Nothing matches “{q}”. Try other words.',
  	"search_pages" varchar DEFAULT 'Page',
  	"search_insights" varchar DEFAULT 'Insight',
  	"search_jobs" varchar DEFAULT 'Role',
  	"search_projects" varchar DEFAULT 'Project',
  	"downloads_get" varchar DEFAULT 'Download',
  	"downloads_request" varchar DEFAULT 'Request',
  	"downloads_gated" varchar DEFAULT 'Tell us who you are, and the file is yours.',
  	"downloads_close" varchar DEFAULT 'Close',
  	"downloads_brochure" varchar DEFAULT 'Brochure',
  	"downloads_report" varchar DEFAULT 'Report',
  	"downloads_credential" varchar DEFAULT 'Credential',
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_module_strings_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_review_status" "payload"."enum__module_strings_v_version_review_status" DEFAULT 'none',
  	"version_review_note" varchar,
  	"version__status" "payload"."enum__module_strings_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "payload"."enum__module_strings_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "payload"."_module_strings_v_locales" (
  	"version_careers_filter_division" varchar DEFAULT 'Division',
  	"version_careers_filter_city" varchar DEFAULT 'City',
  	"version_careers_filter_type" varchar DEFAULT 'Type',
  	"version_careers_all_divisions" varchar DEFAULT 'All divisions',
  	"version_careers_all_cities" varchar DEFAULT 'All cities',
  	"version_careers_all_types" varchar DEFAULT 'All types',
  	"version_careers_full_time" varchar DEFAULT 'Full time',
  	"version_careers_contract" varchar DEFAULT 'Contract',
  	"version_careers_internship" varchar DEFAULT 'Internship',
  	"version_careers_no_match" varchar DEFAULT 'No roles match these filters.',
  	"version_careers_view_role" varchar DEFAULT 'View role',
  	"version_careers_experience" varchar DEFAULT 'Experience',
  	"version_careers_openings" varchar DEFAULT 'Openings',
  	"version_careers_closes" varchar DEFAULT 'Apply by {date}',
  	"version_careers_all_roles" varchar DEFAULT 'All roles',
  	"version_careers_apply_label" varchar DEFAULT 'Apply',
  	"version_careers_apply_title" varchar DEFAULT 'APPLY FOR THIS ROLE.',
  	"version_careers_apply_lede" varchar DEFAULT 'Tell us about yourself and attach your CV. We read every application.',
  	"version_careers_name" varchar DEFAULT 'Name',
  	"version_careers_name_placeholder" varchar DEFAULT 'Your name',
  	"version_careers_email" varchar DEFAULT 'Email',
  	"version_careers_email_placeholder" varchar DEFAULT 'name@email.com',
  	"version_careers_phone" varchar DEFAULT 'Phone',
  	"version_careers_phone_placeholder" varchar DEFAULT '+91',
  	"version_careers_city" varchar DEFAULT 'City',
  	"version_careers_city_placeholder" varchar DEFAULT 'Where you live',
  	"version_careers_current_role" varchar DEFAULT 'Current role',
  	"version_careers_current_role_placeholder" varchar DEFAULT 'Your role and employer',
  	"version_careers_cv" varchar DEFAULT 'CV',
  	"version_careers_cv_placeholder" varchar DEFAULT 'Attach your CV',
  	"version_careers_cv_hint" varchar DEFAULT 'PDF or DOCX, up to 5 MB.',
  	"version_careers_cover_note" varchar DEFAULT 'Cover note',
  	"version_careers_cover_note_placeholder" varchar DEFAULT 'Anything you would like us to know',
  	"version_careers_consent" varchar DEFAULT 'I agree that my details and CV may be used to consider my application, as described in the {privacy}.',
  	"version_careers_privacy_link" varchar DEFAULT 'privacy notice',
  	"version_careers_submit" varchar DEFAULT 'Send Application',
  	"version_careers_cv_required" varchar DEFAULT 'Please attach your CV.',
  	"version_careers_cv_type" varchar DEFAULT 'Please attach a PDF or a Word (DOCX) file.',
  	"version_careers_cv_size" varchar DEFAULT 'Please attach a file of 5 MB or less.',
  	"version_careers_job_closed" varchar DEFAULT 'This role has closed. Please look at the other open roles.',
  	"version_careers_thanks" varchar DEFAULT 'Thank you, {name}. We have received your application.',
  	"version_careers_confirmation_subject" varchar DEFAULT 'Your application to {site}',
  	"version_careers_confirmation_body" varchar DEFAULT 'Dear {name},
  
  Thank you for applying for {job}. We have received your application, and our team will be in touch if your profile matches the role.
  
  {site}',
  	"version_careers_open_application" varchar DEFAULT 'an open application',
  	"version_insights_tabs" varchar DEFAULT 'Insight types',
  	"version_insights_all" varchar DEFAULT 'All',
  	"version_insights_articles" varchar DEFAULT 'Articles',
  	"version_insights_case_studies" varchar DEFAULT 'Case studies',
  	"version_insights_press" varchar DEFAULT 'Press',
  	"version_insights_reports" varchar DEFAULT 'Reports',
  	"version_insights_article" varchar DEFAULT 'Article',
  	"version_insights_case_study" varchar DEFAULT 'Case study',
  	"version_insights_press_item" varchar DEFAULT 'Press',
  	"version_insights_report" varchar DEFAULT 'Report',
  	"version_insights_featured" varchar DEFAULT 'Featured',
  	"version_insights_read" varchar DEFAULT 'Read',
  	"version_insights_related" varchar DEFAULT 'Related insights',
  	"version_insights_all_insights" varchar DEFAULT 'All insights',
  	"version_insights_none_of_kind" varchar DEFAULT 'Nothing of this kind yet.',
  	"version_search_label" varchar DEFAULT 'Search',
  	"version_search_title" varchar DEFAULT 'SEARCH THE SITE.',
  	"version_search_field" varchar DEFAULT 'Search for',
  	"version_search_placeholder" varchar DEFAULT 'What are you looking for?',
  	"version_search_submit" varchar DEFAULT 'Search',
  	"version_search_one" varchar DEFAULT '1 result for “{q}”',
  	"version_search_many" varchar DEFAULT '{count} results for “{q}”',
  	"version_search_none" varchar DEFAULT 'Nothing matches “{q}”. Try other words.',
  	"version_search_pages" varchar DEFAULT 'Page',
  	"version_search_insights" varchar DEFAULT 'Insight',
  	"version_search_jobs" varchar DEFAULT 'Role',
  	"version_search_projects" varchar DEFAULT 'Project',
  	"version_downloads_get" varchar DEFAULT 'Download',
  	"version_downloads_request" varchar DEFAULT 'Request',
  	"version_downloads_gated" varchar DEFAULT 'Tell us who you are, and the file is yours.',
  	"version_downloads_close" varchar DEFAULT 'Close',
  	"version_downloads_brochure" varchar DEFAULT 'Brochure',
  	"version_downloads_report" varchar DEFAULT 'Report',
  	"version_downloads_credential" varchar DEFAULT 'Credential',
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."announcement_bar" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"enabled" boolean DEFAULT false,
  	"link_type" "payload"."enum_announcement_bar_link_type" DEFAULT 'internal',
  	"link_new_tab" boolean,
  	"link_page_id" integer,
  	"link_url" varchar,
  	"link_anchor" varchar,
  	"link_email" varchar,
  	"link_tel" varchar,
  	"link_file_id" integer,
  	"link_division_id" integer,
  	"theme" "payload"."enum_announcement_bar_theme" DEFAULT 'ink',
  	"starts_at" timestamp(3) with time zone,
  	"ends_at" timestamp(3) with time zone,
  	"dismissible" boolean DEFAULT true,
  	"review_status" "payload"."enum_announcement_bar_review_status" DEFAULT 'none',
  	"review_note" varchar,
  	"_status" "payload"."enum_announcement_bar_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload"."announcement_bar_locales" (
  	"text" varchar,
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."announcement_bar_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"divisions_id" integer,
  	"insights_id" integer,
  	"jobs_id" integer,
  	"projects_id" integer
  );
  
  CREATE TABLE "payload"."_announcement_bar_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_enabled" boolean DEFAULT false,
  	"version_link_type" "payload"."enum__announcement_bar_v_version_link_type" DEFAULT 'internal',
  	"version_link_new_tab" boolean,
  	"version_link_page_id" integer,
  	"version_link_url" varchar,
  	"version_link_anchor" varchar,
  	"version_link_email" varchar,
  	"version_link_tel" varchar,
  	"version_link_file_id" integer,
  	"version_link_division_id" integer,
  	"version_theme" "payload"."enum__announcement_bar_v_version_theme" DEFAULT 'ink',
  	"version_starts_at" timestamp(3) with time zone,
  	"version_ends_at" timestamp(3) with time zone,
  	"version_dismissible" boolean DEFAULT true,
  	"version_review_status" "payload"."enum__announcement_bar_v_version_review_status" DEFAULT 'none',
  	"version_review_note" varchar,
  	"version__status" "payload"."enum__announcement_bar_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "payload"."enum__announcement_bar_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "payload"."_announcement_bar_v_locales" (
  	"version_text" varchar,
  	"version_link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_announcement_bar_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"divisions_id" integer,
  	"insights_id" integer,
  	"jobs_id" integer,
  	"projects_id" integer
  );
  
  CREATE TABLE "payload"."cookie_consent_categories" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" "payload"."enum_cookie_consent_categories_key",
  	"required" boolean DEFAULT false
  );
  
  CREATE TABLE "payload"."cookie_consent_categories_locales" (
  	"label" varchar,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."cookie_consent" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"enabled" boolean DEFAULT true,
  	"policy_type" "payload"."enum_cookie_consent_policy_type" DEFAULT 'internal',
  	"policy_new_tab" boolean,
  	"policy_page_id" integer,
  	"policy_url" varchar,
  	"policy_anchor" varchar,
  	"policy_email" varchar,
  	"policy_tel" varchar,
  	"policy_file_id" integer,
  	"policy_division_id" integer,
  	"review_status" "payload"."enum_cookie_consent_review_status" DEFAULT 'none',
  	"review_note" varchar,
  	"_status" "payload"."enum_cookie_consent_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload"."cookie_consent_locales" (
  	"title" varchar DEFAULT 'Cookies',
  	"body" varchar DEFAULT 'We use necessary cookies to run this site, and analytics cookies, only with your consent, to improve it.',
  	"accept_all" varchar DEFAULT 'Accept all',
  	"reject_all" varchar DEFAULT 'Necessary only',
  	"save" varchar DEFAULT 'Save choices',
  	"manage" varchar DEFAULT 'Cookie settings',
  	"policy_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."cookie_consent_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"divisions_id" integer,
  	"insights_id" integer,
  	"jobs_id" integer,
  	"projects_id" integer
  );
  
  CREATE TABLE "payload"."_cookie_consent_v_version_categories" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" "payload"."enum__cookie_consent_v_version_categories_key",
  	"required" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_cookie_consent_v_version_categories_locales" (
  	"label" varchar,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_cookie_consent_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_enabled" boolean DEFAULT true,
  	"version_policy_type" "payload"."enum__cookie_consent_v_version_policy_type" DEFAULT 'internal',
  	"version_policy_new_tab" boolean,
  	"version_policy_page_id" integer,
  	"version_policy_url" varchar,
  	"version_policy_anchor" varchar,
  	"version_policy_email" varchar,
  	"version_policy_tel" varchar,
  	"version_policy_file_id" integer,
  	"version_policy_division_id" integer,
  	"version_review_status" "payload"."enum__cookie_consent_v_version_review_status" DEFAULT 'none',
  	"version_review_note" varchar,
  	"version__status" "payload"."enum__cookie_consent_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "payload"."enum__cookie_consent_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "payload"."_cookie_consent_v_locales" (
  	"version_title" varchar DEFAULT 'Cookies',
  	"version_body" varchar DEFAULT 'We use necessary cookies to run this site, and analytics cookies, only with your consent, to improve it.',
  	"version_accept_all" varchar DEFAULT 'Accept all',
  	"version_reject_all" varchar DEFAULT 'Necessary only',
  	"version_save" varchar DEFAULT 'Save choices',
  	"version_manage" varchar DEFAULT 'Cookie settings',
  	"version_policy_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_cookie_consent_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"divisions_id" integer,
  	"insights_id" integer,
  	"jobs_id" integer,
  	"projects_id" integer
  );
  
  CREATE TABLE "payload"."payload_jobs_stats" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"stats" jsonb,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "payload"."pages_blocks_hero_field" ADD CONSTRAINT "pages_blocks_hero_field_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_hero_field_locales" ADD CONSTRAINT "pages_blocks_hero_field_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_hero_field"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_split_images" ADD CONSTRAINT "pages_blocks_split_images_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_split_images" ADD CONSTRAINT "pages_blocks_split_images_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_split"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_split" ADD CONSTRAINT "pages_blocks_split_header_cta_page_id_pages_id_fk" FOREIGN KEY ("header_cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_split" ADD CONSTRAINT "pages_blocks_split_header_cta_file_id_media_id_fk" FOREIGN KEY ("header_cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_split" ADD CONSTRAINT "pages_blocks_split_header_cta_division_id_divisions_id_fk" FOREIGN KEY ("header_cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_split" ADD CONSTRAINT "pages_blocks_split_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_split_locales" ADD CONSTRAINT "pages_blocks_split_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_split"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_intro_figures" ADD CONSTRAINT "pages_blocks_intro_figures_stat_id_stats_id_fk" FOREIGN KEY ("stat_id") REFERENCES "payload"."stats"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_intro_figures" ADD CONSTRAINT "pages_blocks_intro_figures_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_intro"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_intro_figures_locales" ADD CONSTRAINT "pages_blocks_intro_figures_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_intro_figures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_intro" ADD CONSTRAINT "pages_blocks_intro_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_intro_locales" ADD CONSTRAINT "pages_blocks_intro_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_intro"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_tile_image" ADD CONSTRAINT "pages_blocks_tile_image_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_tile_image" ADD CONSTRAINT "pages_blocks_tile_image_mobile_image_id_media_id_fk" FOREIGN KEY ("mobile_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_tile_image" ADD CONSTRAINT "pages_blocks_tile_image_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_pictures_images" ADD CONSTRAINT "pages_blocks_pictures_images_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_pictures_images" ADD CONSTRAINT "pages_blocks_pictures_images_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_pictures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_pictures" ADD CONSTRAINT "pages_blocks_pictures_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_rich_text" ADD CONSTRAINT "pages_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_rich_text_locales" ADD CONSTRAINT "pages_blocks_rich_text_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_rich_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_stat_groups_groups_figures" ADD CONSTRAINT "pages_blocks_stat_groups_groups_figures_stat_id_stats_id_fk" FOREIGN KEY ("stat_id") REFERENCES "payload"."stats"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_stat_groups_groups_figures" ADD CONSTRAINT "pages_blocks_stat_groups_groups_figures_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_stat_groups_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_stat_groups_groups_figures_locales" ADD CONSTRAINT "pages_blocks_stat_groups_groups_figures_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_stat_groups_groups_figures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_stat_groups_groups" ADD CONSTRAINT "pages_blocks_stat_groups_groups_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_stat_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_stat_groups_groups_locales" ADD CONSTRAINT "pages_blocks_stat_groups_groups_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_stat_groups_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_stat_groups" ADD CONSTRAINT "pages_blocks_stat_groups_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_stat_groups_locales" ADD CONSTRAINT "pages_blocks_stat_groups_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_stat_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_figure_grid_items" ADD CONSTRAINT "pages_blocks_figure_grid_items_stat_id_stats_id_fk" FOREIGN KEY ("stat_id") REFERENCES "payload"."stats"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_figure_grid_items" ADD CONSTRAINT "pages_blocks_figure_grid_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_figure_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_figure_grid_items_locales" ADD CONSTRAINT "pages_blocks_figure_grid_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_figure_grid_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_figure_grid" ADD CONSTRAINT "pages_blocks_figure_grid_header_cta_page_id_pages_id_fk" FOREIGN KEY ("header_cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_figure_grid" ADD CONSTRAINT "pages_blocks_figure_grid_header_cta_file_id_media_id_fk" FOREIGN KEY ("header_cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_figure_grid" ADD CONSTRAINT "pages_blocks_figure_grid_header_cta_division_id_divisions_id_fk" FOREIGN KEY ("header_cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_figure_grid" ADD CONSTRAINT "pages_blocks_figure_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_figure_grid_locales" ADD CONSTRAINT "pages_blocks_figure_grid_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_figure_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_numbered_list_items" ADD CONSTRAINT "pages_blocks_numbered_list_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_numbered_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_numbered_list_items_locales" ADD CONSTRAINT "pages_blocks_numbered_list_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_numbered_list_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_numbered_list" ADD CONSTRAINT "pages_blocks_numbered_list_header_cta_page_id_pages_id_fk" FOREIGN KEY ("header_cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_numbered_list" ADD CONSTRAINT "pages_blocks_numbered_list_header_cta_file_id_media_id_fk" FOREIGN KEY ("header_cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_numbered_list" ADD CONSTRAINT "pages_blocks_numbered_list_header_cta_division_id_divisions_id_fk" FOREIGN KEY ("header_cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_numbered_list" ADD CONSTRAINT "pages_blocks_numbered_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_numbered_list_locales" ADD CONSTRAINT "pages_blocks_numbered_list_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_numbered_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_row_list_rows" ADD CONSTRAINT "pages_blocks_row_list_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_row_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_row_list_rows_locales" ADD CONSTRAINT "pages_blocks_row_list_rows_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_row_list_rows"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_row_list" ADD CONSTRAINT "pages_blocks_row_list_header_cta_page_id_pages_id_fk" FOREIGN KEY ("header_cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_row_list" ADD CONSTRAINT "pages_blocks_row_list_header_cta_file_id_media_id_fk" FOREIGN KEY ("header_cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_row_list" ADD CONSTRAINT "pages_blocks_row_list_header_cta_division_id_divisions_id_fk" FOREIGN KEY ("header_cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_row_list" ADD CONSTRAINT "pages_blocks_row_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_row_list_locales" ADD CONSTRAINT "pages_blocks_row_list_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_row_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_item_grid_items" ADD CONSTRAINT "pages_blocks_item_grid_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_item_grid_items" ADD CONSTRAINT "pages_blocks_item_grid_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_item_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_item_grid_items_locales" ADD CONSTRAINT "pages_blocks_item_grid_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_item_grid_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_item_grid" ADD CONSTRAINT "pages_blocks_item_grid_header_cta_page_id_pages_id_fk" FOREIGN KEY ("header_cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_item_grid" ADD CONSTRAINT "pages_blocks_item_grid_header_cta_file_id_media_id_fk" FOREIGN KEY ("header_cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_item_grid" ADD CONSTRAINT "pages_blocks_item_grid_header_cta_division_id_divisions_id_fk" FOREIGN KEY ("header_cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_item_grid" ADD CONSTRAINT "pages_blocks_item_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_item_grid_locales" ADD CONSTRAINT "pages_blocks_item_grid_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_item_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_timeline" ADD CONSTRAINT "pages_blocks_timeline_header_cta_page_id_pages_id_fk" FOREIGN KEY ("header_cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_timeline" ADD CONSTRAINT "pages_blocks_timeline_header_cta_file_id_media_id_fk" FOREIGN KEY ("header_cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_timeline" ADD CONSTRAINT "pages_blocks_timeline_header_cta_division_id_divisions_id_fk" FOREIGN KEY ("header_cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_timeline" ADD CONSTRAINT "pages_blocks_timeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_timeline_locales" ADD CONSTRAINT "pages_blocks_timeline_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_timeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_leaders_slider" ADD CONSTRAINT "pages_blocks_leaders_slider_header_cta_page_id_pages_id_fk" FOREIGN KEY ("header_cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_leaders_slider" ADD CONSTRAINT "pages_blocks_leaders_slider_header_cta_file_id_media_id_fk" FOREIGN KEY ("header_cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_leaders_slider" ADD CONSTRAINT "pages_blocks_leaders_slider_header_cta_division_id_divisions_id_fk" FOREIGN KEY ("header_cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_leaders_slider" ADD CONSTRAINT "pages_blocks_leaders_slider_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_leaders_slider_locales" ADD CONSTRAINT "pages_blocks_leaders_slider_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_leaders_slider"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_insights_grid" ADD CONSTRAINT "pages_blocks_insights_grid_header_cta_page_id_pages_id_fk" FOREIGN KEY ("header_cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_insights_grid" ADD CONSTRAINT "pages_blocks_insights_grid_header_cta_file_id_media_id_fk" FOREIGN KEY ("header_cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_insights_grid" ADD CONSTRAINT "pages_blocks_insights_grid_header_cta_division_id_divisions_id_fk" FOREIGN KEY ("header_cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_insights_grid" ADD CONSTRAINT "pages_blocks_insights_grid_division_id_divisions_id_fk" FOREIGN KEY ("division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_insights_grid" ADD CONSTRAINT "pages_blocks_insights_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_insights_grid_locales" ADD CONSTRAINT "pages_blocks_insights_grid_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_insights_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD CONSTRAINT "pages_blocks_jobs_list_header_cta_page_id_pages_id_fk" FOREIGN KEY ("header_cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD CONSTRAINT "pages_blocks_jobs_list_header_cta_file_id_media_id_fk" FOREIGN KEY ("header_cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD CONSTRAINT "pages_blocks_jobs_list_header_cta_division_id_divisions_id_fk" FOREIGN KEY ("header_cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD CONSTRAINT "pages_blocks_jobs_list_division_id_divisions_id_fk" FOREIGN KEY ("division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD CONSTRAINT "pages_blocks_jobs_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_jobs_list_locales" ADD CONSTRAINT "pages_blocks_jobs_list_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_jobs_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_downloads_list" ADD CONSTRAINT "pages_blocks_downloads_list_header_cta_page_id_pages_id_fk" FOREIGN KEY ("header_cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_downloads_list" ADD CONSTRAINT "pages_blocks_downloads_list_header_cta_file_id_media_id_fk" FOREIGN KEY ("header_cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_downloads_list" ADD CONSTRAINT "pages_blocks_downloads_list_header_cta_division_id_divisions_id_fk" FOREIGN KEY ("header_cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_downloads_list" ADD CONSTRAINT "pages_blocks_downloads_list_division_id_divisions_id_fk" FOREIGN KEY ("division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_downloads_list" ADD CONSTRAINT "pages_blocks_downloads_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_downloads_list_locales" ADD CONSTRAINT "pages_blocks_downloads_list_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_downloads_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_cta_band_ctas" ADD CONSTRAINT "pages_blocks_cta_band_ctas_cta_page_id_pages_id_fk" FOREIGN KEY ("cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_cta_band_ctas" ADD CONSTRAINT "pages_blocks_cta_band_ctas_cta_file_id_media_id_fk" FOREIGN KEY ("cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_cta_band_ctas" ADD CONSTRAINT "pages_blocks_cta_band_ctas_cta_division_id_divisions_id_fk" FOREIGN KEY ("cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_cta_band_ctas" ADD CONSTRAINT "pages_blocks_cta_band_ctas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_cta_band"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_cta_band_ctas_locales" ADD CONSTRAINT "pages_blocks_cta_band_ctas_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_cta_band_ctas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_cta_band" ADD CONSTRAINT "pages_blocks_cta_band_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_cta_band_locales" ADD CONSTRAINT "pages_blocks_cta_band_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_cta_band"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_enquiry_band" ADD CONSTRAINT "pages_blocks_enquiry_band_form_id_forms_id_fk" FOREIGN KEY ("form_id") REFERENCES "payload"."forms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_enquiry_band" ADD CONSTRAINT "pages_blocks_enquiry_band_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_enquiry_band_locales" ADD CONSTRAINT "pages_blocks_enquiry_band_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_enquiry_band"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_contact_block" ADD CONSTRAINT "pages_blocks_contact_block_form_id_forms_id_fk" FOREIGN KEY ("form_id") REFERENCES "payload"."forms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_contact_block" ADD CONSTRAINT "pages_blocks_contact_block_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_contact_block_locales" ADD CONSTRAINT "pages_blocks_contact_block_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_contact_block"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_careers_band" ADD CONSTRAINT "pages_blocks_careers_band_header_cta_page_id_pages_id_fk" FOREIGN KEY ("header_cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_careers_band" ADD CONSTRAINT "pages_blocks_careers_band_header_cta_file_id_media_id_fk" FOREIGN KEY ("header_cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_careers_band" ADD CONSTRAINT "pages_blocks_careers_band_header_cta_division_id_divisions_id_fk" FOREIGN KEY ("header_cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_careers_band" ADD CONSTRAINT "pages_blocks_careers_band_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_careers_band_locales" ADD CONSTRAINT "pages_blocks_careers_band_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_careers_band"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_careers_apply" ADD CONSTRAINT "pages_blocks_careers_apply_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_careers_apply_locales" ADD CONSTRAINT "pages_blocks_careers_apply_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_careers_apply"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_breadcrumbs" ADD CONSTRAINT "pages_breadcrumbs_doc_id_pages_id_fk" FOREIGN KEY ("doc_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_breadcrumbs" ADD CONSTRAINT "pages_breadcrumbs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages" ADD CONSTRAINT "pages_parent_id_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_locales" ADD CONSTRAINT "pages_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_locales" ADD CONSTRAINT "pages_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_rels" ADD CONSTRAINT "pages_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_rels" ADD CONSTRAINT "pages_rels_divisions_fk" FOREIGN KEY ("divisions_id") REFERENCES "payload"."divisions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_rels" ADD CONSTRAINT "pages_rels_insights_fk" FOREIGN KEY ("insights_id") REFERENCES "payload"."insights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_rels" ADD CONSTRAINT "pages_rels_jobs_fk" FOREIGN KEY ("jobs_id") REFERENCES "payload"."jobs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_rels" ADD CONSTRAINT "pages_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "payload"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_hero_field" ADD CONSTRAINT "_pages_v_blocks_hero_field_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_hero_field_locales" ADD CONSTRAINT "_pages_v_blocks_hero_field_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_hero_field"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_split_images" ADD CONSTRAINT "_pages_v_blocks_split_images_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_split_images" ADD CONSTRAINT "_pages_v_blocks_split_images_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_split"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_split" ADD CONSTRAINT "_pages_v_blocks_split_header_cta_page_id_pages_id_fk" FOREIGN KEY ("header_cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_split" ADD CONSTRAINT "_pages_v_blocks_split_header_cta_file_id_media_id_fk" FOREIGN KEY ("header_cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_split" ADD CONSTRAINT "_pages_v_blocks_split_header_cta_division_id_divisions_id_fk" FOREIGN KEY ("header_cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_split" ADD CONSTRAINT "_pages_v_blocks_split_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_split_locales" ADD CONSTRAINT "_pages_v_blocks_split_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_split"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_intro_figures" ADD CONSTRAINT "_pages_v_blocks_intro_figures_stat_id_stats_id_fk" FOREIGN KEY ("stat_id") REFERENCES "payload"."stats"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_intro_figures" ADD CONSTRAINT "_pages_v_blocks_intro_figures_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_intro"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_intro_figures_locales" ADD CONSTRAINT "_pages_v_blocks_intro_figures_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_intro_figures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_intro" ADD CONSTRAINT "_pages_v_blocks_intro_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_intro_locales" ADD CONSTRAINT "_pages_v_blocks_intro_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_intro"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_tile_image" ADD CONSTRAINT "_pages_v_blocks_tile_image_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_tile_image" ADD CONSTRAINT "_pages_v_blocks_tile_image_mobile_image_id_media_id_fk" FOREIGN KEY ("mobile_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_tile_image" ADD CONSTRAINT "_pages_v_blocks_tile_image_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_pictures_images" ADD CONSTRAINT "_pages_v_blocks_pictures_images_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_pictures_images" ADD CONSTRAINT "_pages_v_blocks_pictures_images_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_pictures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_pictures" ADD CONSTRAINT "_pages_v_blocks_pictures_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_rich_text" ADD CONSTRAINT "_pages_v_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_rich_text_locales" ADD CONSTRAINT "_pages_v_blocks_rich_text_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_rich_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_stat_groups_groups_figures" ADD CONSTRAINT "_pages_v_blocks_stat_groups_groups_figures_stat_id_stats_id_fk" FOREIGN KEY ("stat_id") REFERENCES "payload"."stats"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_stat_groups_groups_figures" ADD CONSTRAINT "_pages_v_blocks_stat_groups_groups_figures_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_stat_groups_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_stat_groups_groups_figures_locales" ADD CONSTRAINT "_pages_v_blocks_stat_groups_groups_figures_locales_parent_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_stat_groups_groups_figures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_stat_groups_groups" ADD CONSTRAINT "_pages_v_blocks_stat_groups_groups_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_stat_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_stat_groups_groups_locales" ADD CONSTRAINT "_pages_v_blocks_stat_groups_groups_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_stat_groups_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_stat_groups" ADD CONSTRAINT "_pages_v_blocks_stat_groups_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_stat_groups_locales" ADD CONSTRAINT "_pages_v_blocks_stat_groups_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_stat_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_figure_grid_items" ADD CONSTRAINT "_pages_v_blocks_figure_grid_items_stat_id_stats_id_fk" FOREIGN KEY ("stat_id") REFERENCES "payload"."stats"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_figure_grid_items" ADD CONSTRAINT "_pages_v_blocks_figure_grid_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_figure_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_figure_grid_items_locales" ADD CONSTRAINT "_pages_v_blocks_figure_grid_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_figure_grid_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_figure_grid" ADD CONSTRAINT "_pages_v_blocks_figure_grid_header_cta_page_id_pages_id_fk" FOREIGN KEY ("header_cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_figure_grid" ADD CONSTRAINT "_pages_v_blocks_figure_grid_header_cta_file_id_media_id_fk" FOREIGN KEY ("header_cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_figure_grid" ADD CONSTRAINT "_pages_v_blocks_figure_grid_header_cta_division_id_divisions_id_fk" FOREIGN KEY ("header_cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_figure_grid" ADD CONSTRAINT "_pages_v_blocks_figure_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_figure_grid_locales" ADD CONSTRAINT "_pages_v_blocks_figure_grid_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_figure_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_numbered_list_items" ADD CONSTRAINT "_pages_v_blocks_numbered_list_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_numbered_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_numbered_list_items_locales" ADD CONSTRAINT "_pages_v_blocks_numbered_list_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_numbered_list_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_numbered_list" ADD CONSTRAINT "_pages_v_blocks_numbered_list_header_cta_page_id_pages_id_fk" FOREIGN KEY ("header_cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_numbered_list" ADD CONSTRAINT "_pages_v_blocks_numbered_list_header_cta_file_id_media_id_fk" FOREIGN KEY ("header_cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_numbered_list" ADD CONSTRAINT "_pages_v_blocks_numbered_list_header_cta_division_id_divisions_id_fk" FOREIGN KEY ("header_cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_numbered_list" ADD CONSTRAINT "_pages_v_blocks_numbered_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_numbered_list_locales" ADD CONSTRAINT "_pages_v_blocks_numbered_list_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_numbered_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_row_list_rows" ADD CONSTRAINT "_pages_v_blocks_row_list_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_row_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_row_list_rows_locales" ADD CONSTRAINT "_pages_v_blocks_row_list_rows_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_row_list_rows"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_row_list" ADD CONSTRAINT "_pages_v_blocks_row_list_header_cta_page_id_pages_id_fk" FOREIGN KEY ("header_cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_row_list" ADD CONSTRAINT "_pages_v_blocks_row_list_header_cta_file_id_media_id_fk" FOREIGN KEY ("header_cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_row_list" ADD CONSTRAINT "_pages_v_blocks_row_list_header_cta_division_id_divisions_id_fk" FOREIGN KEY ("header_cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_row_list" ADD CONSTRAINT "_pages_v_blocks_row_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_row_list_locales" ADD CONSTRAINT "_pages_v_blocks_row_list_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_row_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_item_grid_items" ADD CONSTRAINT "_pages_v_blocks_item_grid_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_item_grid_items" ADD CONSTRAINT "_pages_v_blocks_item_grid_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_item_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_item_grid_items_locales" ADD CONSTRAINT "_pages_v_blocks_item_grid_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_item_grid_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_item_grid" ADD CONSTRAINT "_pages_v_blocks_item_grid_header_cta_page_id_pages_id_fk" FOREIGN KEY ("header_cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_item_grid" ADD CONSTRAINT "_pages_v_blocks_item_grid_header_cta_file_id_media_id_fk" FOREIGN KEY ("header_cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_item_grid" ADD CONSTRAINT "_pages_v_blocks_item_grid_header_cta_division_id_divisions_id_fk" FOREIGN KEY ("header_cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_item_grid" ADD CONSTRAINT "_pages_v_blocks_item_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_item_grid_locales" ADD CONSTRAINT "_pages_v_blocks_item_grid_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_item_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_timeline" ADD CONSTRAINT "_pages_v_blocks_timeline_header_cta_page_id_pages_id_fk" FOREIGN KEY ("header_cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_timeline" ADD CONSTRAINT "_pages_v_blocks_timeline_header_cta_file_id_media_id_fk" FOREIGN KEY ("header_cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_timeline" ADD CONSTRAINT "_pages_v_blocks_timeline_header_cta_division_id_divisions_id_fk" FOREIGN KEY ("header_cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_timeline" ADD CONSTRAINT "_pages_v_blocks_timeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_timeline_locales" ADD CONSTRAINT "_pages_v_blocks_timeline_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_timeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_leaders_slider" ADD CONSTRAINT "_pages_v_blocks_leaders_slider_header_cta_page_id_pages_id_fk" FOREIGN KEY ("header_cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_leaders_slider" ADD CONSTRAINT "_pages_v_blocks_leaders_slider_header_cta_file_id_media_id_fk" FOREIGN KEY ("header_cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_leaders_slider" ADD CONSTRAINT "_pages_v_blocks_leaders_slider_header_cta_division_id_divisions_id_fk" FOREIGN KEY ("header_cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_leaders_slider" ADD CONSTRAINT "_pages_v_blocks_leaders_slider_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_leaders_slider_locales" ADD CONSTRAINT "_pages_v_blocks_leaders_slider_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_leaders_slider"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_insights_grid" ADD CONSTRAINT "_pages_v_blocks_insights_grid_header_cta_page_id_pages_id_fk" FOREIGN KEY ("header_cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_insights_grid" ADD CONSTRAINT "_pages_v_blocks_insights_grid_header_cta_file_id_media_id_fk" FOREIGN KEY ("header_cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_insights_grid" ADD CONSTRAINT "_pages_v_blocks_insights_grid_header_cta_division_id_divisions_id_fk" FOREIGN KEY ("header_cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_insights_grid" ADD CONSTRAINT "_pages_v_blocks_insights_grid_division_id_divisions_id_fk" FOREIGN KEY ("division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_insights_grid" ADD CONSTRAINT "_pages_v_blocks_insights_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_insights_grid_locales" ADD CONSTRAINT "_pages_v_blocks_insights_grid_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_insights_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD CONSTRAINT "_pages_v_blocks_jobs_list_header_cta_page_id_pages_id_fk" FOREIGN KEY ("header_cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD CONSTRAINT "_pages_v_blocks_jobs_list_header_cta_file_id_media_id_fk" FOREIGN KEY ("header_cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD CONSTRAINT "_pages_v_blocks_jobs_list_header_cta_division_id_divisions_id_fk" FOREIGN KEY ("header_cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD CONSTRAINT "_pages_v_blocks_jobs_list_division_id_divisions_id_fk" FOREIGN KEY ("division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD CONSTRAINT "_pages_v_blocks_jobs_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list_locales" ADD CONSTRAINT "_pages_v_blocks_jobs_list_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_jobs_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_downloads_list" ADD CONSTRAINT "_pages_v_blocks_downloads_list_header_cta_page_id_pages_id_fk" FOREIGN KEY ("header_cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_downloads_list" ADD CONSTRAINT "_pages_v_blocks_downloads_list_header_cta_file_id_media_id_fk" FOREIGN KEY ("header_cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_downloads_list" ADD CONSTRAINT "_pages_v_blocks_downloads_list_header_cta_division_id_divisions_id_fk" FOREIGN KEY ("header_cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_downloads_list" ADD CONSTRAINT "_pages_v_blocks_downloads_list_division_id_divisions_id_fk" FOREIGN KEY ("division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_downloads_list" ADD CONSTRAINT "_pages_v_blocks_downloads_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_downloads_list_locales" ADD CONSTRAINT "_pages_v_blocks_downloads_list_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_downloads_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_cta_band_ctas" ADD CONSTRAINT "_pages_v_blocks_cta_band_ctas_cta_page_id_pages_id_fk" FOREIGN KEY ("cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_cta_band_ctas" ADD CONSTRAINT "_pages_v_blocks_cta_band_ctas_cta_file_id_media_id_fk" FOREIGN KEY ("cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_cta_band_ctas" ADD CONSTRAINT "_pages_v_blocks_cta_band_ctas_cta_division_id_divisions_id_fk" FOREIGN KEY ("cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_cta_band_ctas" ADD CONSTRAINT "_pages_v_blocks_cta_band_ctas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_cta_band"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_cta_band_ctas_locales" ADD CONSTRAINT "_pages_v_blocks_cta_band_ctas_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_cta_band_ctas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_cta_band" ADD CONSTRAINT "_pages_v_blocks_cta_band_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_cta_band_locales" ADD CONSTRAINT "_pages_v_blocks_cta_band_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_cta_band"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_enquiry_band" ADD CONSTRAINT "_pages_v_blocks_enquiry_band_form_id_forms_id_fk" FOREIGN KEY ("form_id") REFERENCES "payload"."forms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_enquiry_band" ADD CONSTRAINT "_pages_v_blocks_enquiry_band_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_enquiry_band_locales" ADD CONSTRAINT "_pages_v_blocks_enquiry_band_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_enquiry_band"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_contact_block" ADD CONSTRAINT "_pages_v_blocks_contact_block_form_id_forms_id_fk" FOREIGN KEY ("form_id") REFERENCES "payload"."forms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_contact_block" ADD CONSTRAINT "_pages_v_blocks_contact_block_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_contact_block_locales" ADD CONSTRAINT "_pages_v_blocks_contact_block_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_contact_block"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_careers_band" ADD CONSTRAINT "_pages_v_blocks_careers_band_header_cta_page_id_pages_id_fk" FOREIGN KEY ("header_cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_careers_band" ADD CONSTRAINT "_pages_v_blocks_careers_band_header_cta_file_id_media_id_fk" FOREIGN KEY ("header_cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_careers_band" ADD CONSTRAINT "_pages_v_blocks_careers_band_header_cta_division_id_divisions_id_fk" FOREIGN KEY ("header_cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_careers_band" ADD CONSTRAINT "_pages_v_blocks_careers_band_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_careers_band_locales" ADD CONSTRAINT "_pages_v_blocks_careers_band_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_careers_band"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_careers_apply" ADD CONSTRAINT "_pages_v_blocks_careers_apply_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_careers_apply_locales" ADD CONSTRAINT "_pages_v_blocks_careers_apply_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_careers_apply"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_version_breadcrumbs" ADD CONSTRAINT "_pages_v_version_breadcrumbs_doc_id_pages_id_fk" FOREIGN KEY ("doc_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_version_breadcrumbs" ADD CONSTRAINT "_pages_v_version_breadcrumbs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v" ADD CONSTRAINT "_pages_v_parent_id_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v" ADD CONSTRAINT "_pages_v_version_parent_id_pages_id_fk" FOREIGN KEY ("version_parent_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_locales" ADD CONSTRAINT "_pages_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_locales" ADD CONSTRAINT "_pages_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_divisions_fk" FOREIGN KEY ("divisions_id") REFERENCES "payload"."divisions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_insights_fk" FOREIGN KEY ("insights_id") REFERENCES "payload"."insights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_jobs_fk" FOREIGN KEY ("jobs_id") REFERENCES "payload"."jobs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "payload"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."in_text" ADD CONSTRAINT "in_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."insights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."in_text_locales" ADD CONSTRAINT "in_text_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."in_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."in_image" ADD CONSTRAINT "in_image_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."in_image" ADD CONSTRAINT "in_image_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."insights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."in_figure" ADD CONSTRAINT "in_figure_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."in_figure" ADD CONSTRAINT "in_figure_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."insights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."in_figure_locales" ADD CONSTRAINT "in_figure_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."in_figure"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."in_quote" ADD CONSTRAINT "in_quote_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."insights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."in_quote_locales" ADD CONSTRAINT "in_quote_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."in_quote"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."in_stat" ADD CONSTRAINT "in_stat_stat_id_stats_id_fk" FOREIGN KEY ("stat_id") REFERENCES "payload"."stats"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."in_stat" ADD CONSTRAINT "in_stat_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."insights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."in_stat_locales" ADD CONSTRAINT "in_stat_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."in_stat"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."in_cta" ADD CONSTRAINT "in_cta_cta_page_id_pages_id_fk" FOREIGN KEY ("cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."in_cta" ADD CONSTRAINT "in_cta_cta_file_id_media_id_fk" FOREIGN KEY ("cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."in_cta" ADD CONSTRAINT "in_cta_cta_division_id_divisions_id_fk" FOREIGN KEY ("cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."in_cta" ADD CONSTRAINT "in_cta_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."insights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."in_cta_locales" ADD CONSTRAINT "in_cta_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."in_cta"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."in_gallery_images" ADD CONSTRAINT "in_gallery_images_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."in_gallery_images" ADD CONSTRAINT "in_gallery_images_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."in_gallery"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."in_gallery_images_locales" ADD CONSTRAINT "in_gallery_images_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."in_gallery_images"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."in_gallery" ADD CONSTRAINT "in_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."insights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."insights" ADD CONSTRAINT "insights_cover_id_media_id_fk" FOREIGN KEY ("cover_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."insights_locales" ADD CONSTRAINT "insights_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."insights_locales" ADD CONSTRAINT "insights_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."insights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."insights_rels" ADD CONSTRAINT "insights_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."insights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."insights_rels" ADD CONSTRAINT "insights_rels_divisions_fk" FOREIGN KEY ("divisions_id") REFERENCES "payload"."divisions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."insights_rels" ADD CONSTRAINT "insights_rels_insights_fk" FOREIGN KEY ("insights_id") REFERENCES "payload"."insights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."insights_rels" ADD CONSTRAINT "insights_rels_jobs_fk" FOREIGN KEY ("jobs_id") REFERENCES "payload"."jobs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."insights_rels" ADD CONSTRAINT "insights_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "payload"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."insights_rels" ADD CONSTRAINT "insights_rels_people_fk" FOREIGN KEY ("people_id") REFERENCES "payload"."people"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."insights_rels" ADD CONSTRAINT "insights_rels_sectors_fk" FOREIGN KEY ("sectors_id") REFERENCES "payload"."sectors"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_in_text_v" ADD CONSTRAINT "_in_text_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_insights_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_in_text_v_locales" ADD CONSTRAINT "_in_text_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_in_text_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_in_image_v" ADD CONSTRAINT "_in_image_v_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_in_image_v" ADD CONSTRAINT "_in_image_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_insights_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_in_figure_v" ADD CONSTRAINT "_in_figure_v_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_in_figure_v" ADD CONSTRAINT "_in_figure_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_insights_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_in_figure_v_locales" ADD CONSTRAINT "_in_figure_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_in_figure_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_in_quote_v" ADD CONSTRAINT "_in_quote_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_insights_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_in_quote_v_locales" ADD CONSTRAINT "_in_quote_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_in_quote_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_in_stat_v" ADD CONSTRAINT "_in_stat_v_stat_id_stats_id_fk" FOREIGN KEY ("stat_id") REFERENCES "payload"."stats"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_in_stat_v" ADD CONSTRAINT "_in_stat_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_insights_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_in_stat_v_locales" ADD CONSTRAINT "_in_stat_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_in_stat_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_in_cta_v" ADD CONSTRAINT "_in_cta_v_cta_page_id_pages_id_fk" FOREIGN KEY ("cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_in_cta_v" ADD CONSTRAINT "_in_cta_v_cta_file_id_media_id_fk" FOREIGN KEY ("cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_in_cta_v" ADD CONSTRAINT "_in_cta_v_cta_division_id_divisions_id_fk" FOREIGN KEY ("cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_in_cta_v" ADD CONSTRAINT "_in_cta_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_insights_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_in_cta_v_locales" ADD CONSTRAINT "_in_cta_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_in_cta_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_in_gallery_v_images" ADD CONSTRAINT "_in_gallery_v_images_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_in_gallery_v_images" ADD CONSTRAINT "_in_gallery_v_images_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_in_gallery_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_in_gallery_v_images_locales" ADD CONSTRAINT "_in_gallery_v_images_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_in_gallery_v_images"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_in_gallery_v" ADD CONSTRAINT "_in_gallery_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_insights_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_insights_v" ADD CONSTRAINT "_insights_v_parent_id_insights_id_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."insights"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_insights_v" ADD CONSTRAINT "_insights_v_version_cover_id_media_id_fk" FOREIGN KEY ("version_cover_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_insights_v_locales" ADD CONSTRAINT "_insights_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_insights_v_locales" ADD CONSTRAINT "_insights_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_insights_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_insights_v_rels" ADD CONSTRAINT "_insights_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."_insights_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_insights_v_rels" ADD CONSTRAINT "_insights_v_rels_divisions_fk" FOREIGN KEY ("divisions_id") REFERENCES "payload"."divisions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_insights_v_rels" ADD CONSTRAINT "_insights_v_rels_insights_fk" FOREIGN KEY ("insights_id") REFERENCES "payload"."insights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_insights_v_rels" ADD CONSTRAINT "_insights_v_rels_jobs_fk" FOREIGN KEY ("jobs_id") REFERENCES "payload"."jobs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_insights_v_rels" ADD CONSTRAINT "_insights_v_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "payload"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_insights_v_rels" ADD CONSTRAINT "_insights_v_rels_people_fk" FOREIGN KEY ("people_id") REFERENCES "payload"."people"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_insights_v_rels" ADD CONSTRAINT "_insights_v_rels_sectors_fk" FOREIGN KEY ("sectors_id") REFERENCES "payload"."sectors"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."projects" ADD CONSTRAINT "projects_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "payload"."clients"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."projects" ADD CONSTRAINT "projects_sector_id_sectors_id_fk" FOREIGN KEY ("sector_id") REFERENCES "payload"."sectors"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."projects" ADD CONSTRAINT "projects_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."projects" ADD CONSTRAINT "projects_case_study_id_insights_id_fk" FOREIGN KEY ("case_study_id") REFERENCES "payload"."insights"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."projects_locales" ADD CONSTRAINT "projects_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."projects_locales" ADD CONSTRAINT "projects_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."projects_rels" ADD CONSTRAINT "projects_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."projects_rels" ADD CONSTRAINT "projects_rels_divisions_fk" FOREIGN KEY ("divisions_id") REFERENCES "payload"."divisions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_projects_v" ADD CONSTRAINT "_projects_v_parent_id_projects_id_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_projects_v" ADD CONSTRAINT "_projects_v_version_client_id_clients_id_fk" FOREIGN KEY ("version_client_id") REFERENCES "payload"."clients"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_projects_v" ADD CONSTRAINT "_projects_v_version_sector_id_sectors_id_fk" FOREIGN KEY ("version_sector_id") REFERENCES "payload"."sectors"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_projects_v" ADD CONSTRAINT "_projects_v_version_photo_id_media_id_fk" FOREIGN KEY ("version_photo_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_projects_v" ADD CONSTRAINT "_projects_v_version_case_study_id_insights_id_fk" FOREIGN KEY ("version_case_study_id") REFERENCES "payload"."insights"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_projects_v_locales" ADD CONSTRAINT "_projects_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_projects_v_locales" ADD CONSTRAINT "_projects_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_projects_v_rels" ADD CONSTRAINT "_projects_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_projects_v_rels" ADD CONSTRAINT "_projects_v_rels_divisions_fk" FOREIGN KEY ("divisions_id") REFERENCES "payload"."divisions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."downloads" ADD CONSTRAINT "downloads_file_id_download_files_id_fk" FOREIGN KEY ("file_id") REFERENCES "payload"."download_files"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."downloads" ADD CONSTRAINT "downloads_gate_form_id_forms_id_fk" FOREIGN KEY ("gate_form_id") REFERENCES "payload"."forms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."downloads" ADD CONSTRAINT "downloads_division_id_divisions_id_fk" FOREIGN KEY ("division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."downloads_locales" ADD CONSTRAINT "downloads_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."downloads"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_downloads_v" ADD CONSTRAINT "_downloads_v_parent_id_downloads_id_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."downloads"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_downloads_v" ADD CONSTRAINT "_downloads_v_version_file_id_download_files_id_fk" FOREIGN KEY ("version_file_id") REFERENCES "payload"."download_files"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_downloads_v" ADD CONSTRAINT "_downloads_v_version_gate_form_id_forms_id_fk" FOREIGN KEY ("version_gate_form_id") REFERENCES "payload"."forms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_downloads_v" ADD CONSTRAINT "_downloads_v_version_division_id_divisions_id_fk" FOREIGN KEY ("version_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_downloads_v_locales" ADD CONSTRAINT "_downloads_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_downloads_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."divisions_more_lines" ADD CONSTRAINT "divisions_more_lines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."divisions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."divisions_more_lines_locales" ADD CONSTRAINT "divisions_more_lines_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."divisions_more_lines"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."divisions_enquiry_emails" ADD CONSTRAINT "divisions_enquiry_emails_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."divisions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."divisions" ADD CONSTRAINT "divisions_card_image_id_media_id_fk" FOREIGN KEY ("card_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."divisions" ADD CONSTRAINT "divisions_card_image_mobile_id_media_id_fk" FOREIGN KEY ("card_image_mobile_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."divisions" ADD CONSTRAINT "divisions_row_image_id_media_id_fk" FOREIGN KEY ("row_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."divisions" ADD CONSTRAINT "divisions_row_image_mobile_id_media_id_fk" FOREIGN KEY ("row_image_mobile_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."divisions" ADD CONSTRAINT "divisions_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."divisions_locales" ADD CONSTRAINT "divisions_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."divisions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_divisions_v_version_more_lines" ADD CONSTRAINT "_divisions_v_version_more_lines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_divisions_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_divisions_v_version_more_lines_locales" ADD CONSTRAINT "_divisions_v_version_more_lines_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_divisions_v_version_more_lines"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_divisions_v_version_enquiry_emails" ADD CONSTRAINT "_divisions_v_version_enquiry_emails_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_divisions_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_divisions_v" ADD CONSTRAINT "_divisions_v_parent_id_divisions_id_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_divisions_v" ADD CONSTRAINT "_divisions_v_version_card_image_id_media_id_fk" FOREIGN KEY ("version_card_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_divisions_v" ADD CONSTRAINT "_divisions_v_version_card_image_mobile_id_media_id_fk" FOREIGN KEY ("version_card_image_mobile_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_divisions_v" ADD CONSTRAINT "_divisions_v_version_row_image_id_media_id_fk" FOREIGN KEY ("version_row_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_divisions_v" ADD CONSTRAINT "_divisions_v_version_row_image_mobile_id_media_id_fk" FOREIGN KEY ("version_row_image_mobile_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_divisions_v" ADD CONSTRAINT "_divisions_v_version_page_id_pages_id_fk" FOREIGN KEY ("version_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_divisions_v_locales" ADD CONSTRAINT "_divisions_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_divisions_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."stats_locales" ADD CONSTRAINT "stats_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."stats"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_stats_v" ADD CONSTRAINT "_stats_v_parent_id_stats_id_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."stats"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_stats_v_locales" ADD CONSTRAINT "_stats_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_stats_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."people" ADD CONSTRAINT "people_division_id_divisions_id_fk" FOREIGN KEY ("division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."people" ADD CONSTRAINT "people_portrait_id_media_id_fk" FOREIGN KEY ("portrait_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."people_locales" ADD CONSTRAINT "people_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."people"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_people_v" ADD CONSTRAINT "_people_v_parent_id_people_id_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."people"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_people_v" ADD CONSTRAINT "_people_v_version_division_id_divisions_id_fk" FOREIGN KEY ("version_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_people_v" ADD CONSTRAINT "_people_v_version_portrait_id_media_id_fk" FOREIGN KEY ("version_portrait_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_people_v_locales" ADD CONSTRAINT "_people_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_people_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."milestones_locales" ADD CONSTRAINT "milestones_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."milestones"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_milestones_v" ADD CONSTRAINT "_milestones_v_parent_id_milestones_id_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."milestones"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_milestones_v_locales" ADD CONSTRAINT "_milestones_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_milestones_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."sectors_locales" ADD CONSTRAINT "sectors_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."sectors"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_sectors_v" ADD CONSTRAINT "_sectors_v_parent_id_sectors_id_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."sectors"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_sectors_v_locales" ADD CONSTRAINT "_sectors_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_sectors_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."clients" ADD CONSTRAINT "clients_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."clients" ADD CONSTRAINT "clients_sector_id_sectors_id_fk" FOREIGN KEY ("sector_id") REFERENCES "payload"."sectors"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."clients_locales" ADD CONSTRAINT "clients_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."clients"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_clients_v" ADD CONSTRAINT "_clients_v_parent_id_clients_id_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."clients"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_clients_v" ADD CONSTRAINT "_clients_v_version_logo_id_media_id_fk" FOREIGN KEY ("version_logo_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_clients_v" ADD CONSTRAINT "_clients_v_version_sector_id_sectors_id_fk" FOREIGN KEY ("version_sector_id") REFERENCES "payload"."sectors"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_clients_v_locales" ADD CONSTRAINT "_clients_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_clients_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."jobs" ADD CONSTRAINT "jobs_division_id_divisions_id_fk" FOREIGN KEY ("division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."jobs_locales" ADD CONSTRAINT "jobs_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."jobs_locales" ADD CONSTRAINT "jobs_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."jobs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."applications_notes" ADD CONSTRAINT "applications_notes_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "payload"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."applications_notes" ADD CONSTRAINT "applications_notes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."applications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."applications" ADD CONSTRAINT "applications_job_id_jobs_id_fk" FOREIGN KEY ("job_id") REFERENCES "payload"."jobs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."applications" ADD CONSTRAINT "applications_cv_id_private_files_id_fk" FOREIGN KEY ("cv_id") REFERENCES "payload"."private_files"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."applications" ADD CONSTRAINT "applications_assignee_id_users_id_fk" FOREIGN KEY ("assignee_id") REFERENCES "payload"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."leads_notes" ADD CONSTRAINT "leads_notes_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "payload"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."leads_notes" ADD CONSTRAINT "leads_notes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."leads"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."leads" ADD CONSTRAINT "leads_source_form_id_forms_id_fk" FOREIGN KEY ("source_form_id") REFERENCES "payload"."forms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."leads" ADD CONSTRAINT "leads_download_id_downloads_id_fk" FOREIGN KEY ("download_id") REFERENCES "payload"."downloads"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."leads" ADD CONSTRAINT "leads_assignee_id_users_id_fk" FOREIGN KEY ("assignee_id") REFERENCES "payload"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."leads" ADD CONSTRAINT "leads_division_id_divisions_id_fk" FOREIGN KEY ("division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."media" ADD CONSTRAINT "media_folder_id_payload_folders_id_fk" FOREIGN KEY ("folder_id") REFERENCES "payload"."payload_folders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."media_locales" ADD CONSTRAINT "media_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."private_files" ADD CONSTRAINT "private_files_owner_id_applications_id_fk" FOREIGN KEY ("owner_id") REFERENCES "payload"."applications"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."users_roles" ADD CONSTRAINT "users_roles_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."users_rels" ADD CONSTRAINT "users_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."users_rels" ADD CONSTRAINT "users_rels_divisions_fk" FOREIGN KEY ("divisions_id") REFERENCES "payload"."divisions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."audit_logs" ADD CONSTRAINT "audit_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "payload"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."webhooks_events" ADD CONSTRAINT "webhooks_events_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."webhooks"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."review_notes" ADD CONSTRAINT "review_notes_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."review_notes" ADD CONSTRAINT "review_notes_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "payload"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."review_notes" ADD CONSTRAINT "review_notes_resolved_by_id_users_id_fk" FOREIGN KEY ("resolved_by_id") REFERENCES "payload"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."redirects_rels" ADD CONSTRAINT "redirects_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."redirects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."redirects_rels" ADD CONSTRAINT "redirects_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."forms_blocks_checkbox" ADD CONSTRAINT "forms_blocks_checkbox_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."forms_blocks_checkbox_locales" ADD CONSTRAINT "forms_blocks_checkbox_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."forms_blocks_checkbox"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."forms_blocks_country" ADD CONSTRAINT "forms_blocks_country_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."forms_blocks_country_locales" ADD CONSTRAINT "forms_blocks_country_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."forms_blocks_country"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."forms_blocks_email" ADD CONSTRAINT "forms_blocks_email_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."forms_blocks_email_locales" ADD CONSTRAINT "forms_blocks_email_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."forms_blocks_email"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."forms_blocks_message" ADD CONSTRAINT "forms_blocks_message_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."forms_blocks_message_locales" ADD CONSTRAINT "forms_blocks_message_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."forms_blocks_message"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."forms_blocks_number" ADD CONSTRAINT "forms_blocks_number_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."forms_blocks_number_locales" ADD CONSTRAINT "forms_blocks_number_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."forms_blocks_number"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."forms_blocks_select_options" ADD CONSTRAINT "forms_blocks_select_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."forms_blocks_select"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."forms_blocks_select_options_locales" ADD CONSTRAINT "forms_blocks_select_options_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."forms_blocks_select_options"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."forms_blocks_select" ADD CONSTRAINT "forms_blocks_select_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."forms_blocks_select_locales" ADD CONSTRAINT "forms_blocks_select_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."forms_blocks_select"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."forms_blocks_state" ADD CONSTRAINT "forms_blocks_state_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."forms_blocks_state_locales" ADD CONSTRAINT "forms_blocks_state_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."forms_blocks_state"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."forms_blocks_text" ADD CONSTRAINT "forms_blocks_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."forms_blocks_text_locales" ADD CONSTRAINT "forms_blocks_text_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."forms_blocks_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."forms_blocks_textarea" ADD CONSTRAINT "forms_blocks_textarea_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."forms_blocks_textarea_locales" ADD CONSTRAINT "forms_blocks_textarea_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."forms_blocks_textarea"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."forms_blocks_consent" ADD CONSTRAINT "forms_blocks_consent_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."forms_blocks_consent" ADD CONSTRAINT "forms_blocks_consent_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."forms_blocks_consent_locales" ADD CONSTRAINT "forms_blocks_consent_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."forms_blocks_consent"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."forms_routing_rules" ADD CONSTRAINT "forms_routing_rules_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."forms_locales" ADD CONSTRAINT "forms_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."forms_texts" ADD CONSTRAINT "forms_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."form_submissions_submission_data" ADD CONSTRAINT "form_submissions_submission_data_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."form_submissions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."form_submissions" ADD CONSTRAINT "form_submissions_form_id_forms_id_fk" FOREIGN KEY ("form_id") REFERENCES "payload"."forms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."search_locales" ADD CONSTRAINT "search_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."search"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."search_rels" ADD CONSTRAINT "search_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."search"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."search_rels" ADD CONSTRAINT "search_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."search_rels" ADD CONSTRAINT "search_rels_insights_fk" FOREIGN KEY ("insights_id") REFERENCES "payload"."insights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."search_rels" ADD CONSTRAINT "search_rels_jobs_fk" FOREIGN KEY ("jobs_id") REFERENCES "payload"."jobs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."search_rels" ADD CONSTRAINT "search_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "payload"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_jobs_log" ADD CONSTRAINT "payload_jobs_log_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."payload_jobs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_folders_folder_type" ADD CONSTRAINT "payload_folders_folder_type_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."payload_folders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_folders" ADD CONSTRAINT "payload_folders_folder_id_payload_folders_id_fk" FOREIGN KEY ("folder_id") REFERENCES "payload"."payload_folders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_insights_fk" FOREIGN KEY ("insights_id") REFERENCES "payload"."insights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "payload"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_downloads_fk" FOREIGN KEY ("downloads_id") REFERENCES "payload"."downloads"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_divisions_fk" FOREIGN KEY ("divisions_id") REFERENCES "payload"."divisions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_stats_fk" FOREIGN KEY ("stats_id") REFERENCES "payload"."stats"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_people_fk" FOREIGN KEY ("people_id") REFERENCES "payload"."people"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_milestones_fk" FOREIGN KEY ("milestones_id") REFERENCES "payload"."milestones"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_sectors_fk" FOREIGN KEY ("sectors_id") REFERENCES "payload"."sectors"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_clients_fk" FOREIGN KEY ("clients_id") REFERENCES "payload"."clients"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_jobs_fk" FOREIGN KEY ("jobs_id") REFERENCES "payload"."jobs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_applications_fk" FOREIGN KEY ("applications_id") REFERENCES "payload"."applications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_leads_fk" FOREIGN KEY ("leads_id") REFERENCES "payload"."leads"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "payload"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_private_files_fk" FOREIGN KEY ("private_files_id") REFERENCES "payload"."private_files"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_download_files_fk" FOREIGN KEY ("download_files_id") REFERENCES "payload"."download_files"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "payload"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_audit_logs_fk" FOREIGN KEY ("audit_logs_id") REFERENCES "payload"."audit_logs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_webhooks_fk" FOREIGN KEY ("webhooks_id") REFERENCES "payload"."webhooks"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_redirects_fk" FOREIGN KEY ("redirects_id") REFERENCES "payload"."redirects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_forms_fk" FOREIGN KEY ("forms_id") REFERENCES "payload"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_form_submissions_fk" FOREIGN KEY ("form_submissions_id") REFERENCES "payload"."form_submissions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_search_fk" FOREIGN KEY ("search_id") REFERENCES "payload"."search"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_payload_folders_fk" FOREIGN KEY ("payload_folders_id") REFERENCES "payload"."payload_folders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "payload"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."header_items_children" ADD CONSTRAINT "header_items_children_link_page_id_pages_id_fk" FOREIGN KEY ("link_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."header_items_children" ADD CONSTRAINT "header_items_children_link_file_id_media_id_fk" FOREIGN KEY ("link_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."header_items_children" ADD CONSTRAINT "header_items_children_link_division_id_divisions_id_fk" FOREIGN KEY ("link_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."header_items_children" ADD CONSTRAINT "header_items_children_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."header_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."header_items_children_locales" ADD CONSTRAINT "header_items_children_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."header_items_children"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."header_items" ADD CONSTRAINT "header_items_link_page_id_pages_id_fk" FOREIGN KEY ("link_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."header_items" ADD CONSTRAINT "header_items_link_file_id_media_id_fk" FOREIGN KEY ("link_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."header_items" ADD CONSTRAINT "header_items_link_division_id_divisions_id_fk" FOREIGN KEY ("link_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."header_items" ADD CONSTRAINT "header_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."header"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."header_items_locales" ADD CONSTRAINT "header_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."header_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."header" ADD CONSTRAINT "header_cta_page_id_pages_id_fk" FOREIGN KEY ("cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."header" ADD CONSTRAINT "header_cta_file_id_media_id_fk" FOREIGN KEY ("cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."header" ADD CONSTRAINT "header_cta_division_id_divisions_id_fk" FOREIGN KEY ("cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."header_locales" ADD CONSTRAINT "header_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."header"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."header_rels" ADD CONSTRAINT "header_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."header"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."header_rels" ADD CONSTRAINT "header_rels_divisions_fk" FOREIGN KEY ("divisions_id") REFERENCES "payload"."divisions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."header_rels" ADD CONSTRAINT "header_rels_insights_fk" FOREIGN KEY ("insights_id") REFERENCES "payload"."insights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."header_rels" ADD CONSTRAINT "header_rels_jobs_fk" FOREIGN KEY ("jobs_id") REFERENCES "payload"."jobs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."header_rels" ADD CONSTRAINT "header_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "payload"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_header_v_version_items_children" ADD CONSTRAINT "_header_v_version_items_children_link_page_id_pages_id_fk" FOREIGN KEY ("link_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_header_v_version_items_children" ADD CONSTRAINT "_header_v_version_items_children_link_file_id_media_id_fk" FOREIGN KEY ("link_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_header_v_version_items_children" ADD CONSTRAINT "_header_v_version_items_children_link_division_id_divisions_id_fk" FOREIGN KEY ("link_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_header_v_version_items_children" ADD CONSTRAINT "_header_v_version_items_children_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_header_v_version_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_header_v_version_items_children_locales" ADD CONSTRAINT "_header_v_version_items_children_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_header_v_version_items_children"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_header_v_version_items" ADD CONSTRAINT "_header_v_version_items_link_page_id_pages_id_fk" FOREIGN KEY ("link_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_header_v_version_items" ADD CONSTRAINT "_header_v_version_items_link_file_id_media_id_fk" FOREIGN KEY ("link_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_header_v_version_items" ADD CONSTRAINT "_header_v_version_items_link_division_id_divisions_id_fk" FOREIGN KEY ("link_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_header_v_version_items" ADD CONSTRAINT "_header_v_version_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_header_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_header_v_version_items_locales" ADD CONSTRAINT "_header_v_version_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_header_v_version_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_header_v" ADD CONSTRAINT "_header_v_version_cta_page_id_pages_id_fk" FOREIGN KEY ("version_cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_header_v" ADD CONSTRAINT "_header_v_version_cta_file_id_media_id_fk" FOREIGN KEY ("version_cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_header_v" ADD CONSTRAINT "_header_v_version_cta_division_id_divisions_id_fk" FOREIGN KEY ("version_cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_header_v_locales" ADD CONSTRAINT "_header_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_header_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_header_v_rels" ADD CONSTRAINT "_header_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."_header_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_header_v_rels" ADD CONSTRAINT "_header_v_rels_divisions_fk" FOREIGN KEY ("divisions_id") REFERENCES "payload"."divisions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_header_v_rels" ADD CONSTRAINT "_header_v_rels_insights_fk" FOREIGN KEY ("insights_id") REFERENCES "payload"."insights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_header_v_rels" ADD CONSTRAINT "_header_v_rels_jobs_fk" FOREIGN KEY ("jobs_id") REFERENCES "payload"."jobs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_header_v_rels" ADD CONSTRAINT "_header_v_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "payload"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."footer_columns_links" ADD CONSTRAINT "footer_columns_links_link_page_id_pages_id_fk" FOREIGN KEY ("link_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."footer_columns_links" ADD CONSTRAINT "footer_columns_links_link_file_id_media_id_fk" FOREIGN KEY ("link_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."footer_columns_links" ADD CONSTRAINT "footer_columns_links_link_division_id_divisions_id_fk" FOREIGN KEY ("link_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."footer_columns_links" ADD CONSTRAINT "footer_columns_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."footer_columns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."footer_columns_links_locales" ADD CONSTRAINT "footer_columns_links_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."footer_columns_links"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."footer_columns" ADD CONSTRAINT "footer_columns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."footer_social_links" ADD CONSTRAINT "footer_social_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."footer_legal" ADD CONSTRAINT "footer_legal_link_page_id_pages_id_fk" FOREIGN KEY ("link_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."footer_legal" ADD CONSTRAINT "footer_legal_link_file_id_media_id_fk" FOREIGN KEY ("link_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."footer_legal" ADD CONSTRAINT "footer_legal_link_division_id_divisions_id_fk" FOREIGN KEY ("link_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."footer_legal" ADD CONSTRAINT "footer_legal_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."footer_legal_locales" ADD CONSTRAINT "footer_legal_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."footer_legal"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."footer_locales" ADD CONSTRAINT "footer_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."footer_rels" ADD CONSTRAINT "footer_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."footer_rels" ADD CONSTRAINT "footer_rels_divisions_fk" FOREIGN KEY ("divisions_id") REFERENCES "payload"."divisions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."footer_rels" ADD CONSTRAINT "footer_rels_insights_fk" FOREIGN KEY ("insights_id") REFERENCES "payload"."insights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."footer_rels" ADD CONSTRAINT "footer_rels_jobs_fk" FOREIGN KEY ("jobs_id") REFERENCES "payload"."jobs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."footer_rels" ADD CONSTRAINT "footer_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "payload"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_footer_v_version_columns_links" ADD CONSTRAINT "_footer_v_version_columns_links_link_page_id_pages_id_fk" FOREIGN KEY ("link_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_footer_v_version_columns_links" ADD CONSTRAINT "_footer_v_version_columns_links_link_file_id_media_id_fk" FOREIGN KEY ("link_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_footer_v_version_columns_links" ADD CONSTRAINT "_footer_v_version_columns_links_link_division_id_divisions_id_fk" FOREIGN KEY ("link_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_footer_v_version_columns_links" ADD CONSTRAINT "_footer_v_version_columns_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_footer_v_version_columns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_footer_v_version_columns_links_locales" ADD CONSTRAINT "_footer_v_version_columns_links_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_footer_v_version_columns_links"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_footer_v_version_columns" ADD CONSTRAINT "_footer_v_version_columns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_footer_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_footer_v_version_social_links" ADD CONSTRAINT "_footer_v_version_social_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_footer_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_footer_v_version_legal" ADD CONSTRAINT "_footer_v_version_legal_link_page_id_pages_id_fk" FOREIGN KEY ("link_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_footer_v_version_legal" ADD CONSTRAINT "_footer_v_version_legal_link_file_id_media_id_fk" FOREIGN KEY ("link_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_footer_v_version_legal" ADD CONSTRAINT "_footer_v_version_legal_link_division_id_divisions_id_fk" FOREIGN KEY ("link_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_footer_v_version_legal" ADD CONSTRAINT "_footer_v_version_legal_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_footer_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_footer_v_version_legal_locales" ADD CONSTRAINT "_footer_v_version_legal_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_footer_v_version_legal"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_footer_v_locales" ADD CONSTRAINT "_footer_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_footer_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_footer_v_rels" ADD CONSTRAINT "_footer_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."_footer_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_footer_v_rels" ADD CONSTRAINT "_footer_v_rels_divisions_fk" FOREIGN KEY ("divisions_id") REFERENCES "payload"."divisions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_footer_v_rels" ADD CONSTRAINT "_footer_v_rels_insights_fk" FOREIGN KEY ("insights_id") REFERENCES "payload"."insights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_footer_v_rels" ADD CONSTRAINT "_footer_v_rels_jobs_fk" FOREIGN KEY ("jobs_id") REFERENCES "payload"."jobs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_footer_v_rels" ADD CONSTRAINT "_footer_v_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "payload"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."site_settings_contact_emails" ADD CONSTRAINT "site_settings_contact_emails_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."site_settings_contact_emails_locales" ADD CONSTRAINT "site_settings_contact_emails_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."site_settings_contact_emails"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."site_settings_contact_phones" ADD CONSTRAINT "site_settings_contact_phones_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."site_settings_contact_phones_locales" ADD CONSTRAINT "site_settings_contact_phones_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."site_settings_contact_phones"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."site_settings_motion_disabled" ADD CONSTRAINT "site_settings_motion_disabled_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."site_settings" ADD CONSTRAINT "site_settings_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."site_settings" ADD CONSTRAINT "site_settings_privacy_page_id_pages_id_fk" FOREIGN KEY ("privacy_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."site_settings_locales" ADD CONSTRAINT "site_settings_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."ui_strings_locales" ADD CONSTRAINT "ui_strings_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."ui_strings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD CONSTRAINT "_ui_strings_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_ui_strings_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."module_strings_locales" ADD CONSTRAINT "module_strings_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."module_strings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_module_strings_v_locales" ADD CONSTRAINT "_module_strings_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_module_strings_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."announcement_bar" ADD CONSTRAINT "announcement_bar_link_page_id_pages_id_fk" FOREIGN KEY ("link_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."announcement_bar" ADD CONSTRAINT "announcement_bar_link_file_id_media_id_fk" FOREIGN KEY ("link_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."announcement_bar" ADD CONSTRAINT "announcement_bar_link_division_id_divisions_id_fk" FOREIGN KEY ("link_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."announcement_bar_locales" ADD CONSTRAINT "announcement_bar_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."announcement_bar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."announcement_bar_rels" ADD CONSTRAINT "announcement_bar_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."announcement_bar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."announcement_bar_rels" ADD CONSTRAINT "announcement_bar_rels_divisions_fk" FOREIGN KEY ("divisions_id") REFERENCES "payload"."divisions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."announcement_bar_rels" ADD CONSTRAINT "announcement_bar_rels_insights_fk" FOREIGN KEY ("insights_id") REFERENCES "payload"."insights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."announcement_bar_rels" ADD CONSTRAINT "announcement_bar_rels_jobs_fk" FOREIGN KEY ("jobs_id") REFERENCES "payload"."jobs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."announcement_bar_rels" ADD CONSTRAINT "announcement_bar_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "payload"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_announcement_bar_v" ADD CONSTRAINT "_announcement_bar_v_version_link_page_id_pages_id_fk" FOREIGN KEY ("version_link_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_announcement_bar_v" ADD CONSTRAINT "_announcement_bar_v_version_link_file_id_media_id_fk" FOREIGN KEY ("version_link_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_announcement_bar_v" ADD CONSTRAINT "_announcement_bar_v_version_link_division_id_divisions_id_fk" FOREIGN KEY ("version_link_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_announcement_bar_v_locales" ADD CONSTRAINT "_announcement_bar_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_announcement_bar_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_announcement_bar_v_rels" ADD CONSTRAINT "_announcement_bar_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."_announcement_bar_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_announcement_bar_v_rels" ADD CONSTRAINT "_announcement_bar_v_rels_divisions_fk" FOREIGN KEY ("divisions_id") REFERENCES "payload"."divisions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_announcement_bar_v_rels" ADD CONSTRAINT "_announcement_bar_v_rels_insights_fk" FOREIGN KEY ("insights_id") REFERENCES "payload"."insights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_announcement_bar_v_rels" ADD CONSTRAINT "_announcement_bar_v_rels_jobs_fk" FOREIGN KEY ("jobs_id") REFERENCES "payload"."jobs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_announcement_bar_v_rels" ADD CONSTRAINT "_announcement_bar_v_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "payload"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."cookie_consent_categories" ADD CONSTRAINT "cookie_consent_categories_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."cookie_consent"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."cookie_consent_categories_locales" ADD CONSTRAINT "cookie_consent_categories_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."cookie_consent_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."cookie_consent" ADD CONSTRAINT "cookie_consent_policy_page_id_pages_id_fk" FOREIGN KEY ("policy_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."cookie_consent" ADD CONSTRAINT "cookie_consent_policy_file_id_media_id_fk" FOREIGN KEY ("policy_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."cookie_consent" ADD CONSTRAINT "cookie_consent_policy_division_id_divisions_id_fk" FOREIGN KEY ("policy_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."cookie_consent_locales" ADD CONSTRAINT "cookie_consent_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."cookie_consent"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."cookie_consent_rels" ADD CONSTRAINT "cookie_consent_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."cookie_consent"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."cookie_consent_rels" ADD CONSTRAINT "cookie_consent_rels_divisions_fk" FOREIGN KEY ("divisions_id") REFERENCES "payload"."divisions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."cookie_consent_rels" ADD CONSTRAINT "cookie_consent_rels_insights_fk" FOREIGN KEY ("insights_id") REFERENCES "payload"."insights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."cookie_consent_rels" ADD CONSTRAINT "cookie_consent_rels_jobs_fk" FOREIGN KEY ("jobs_id") REFERENCES "payload"."jobs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."cookie_consent_rels" ADD CONSTRAINT "cookie_consent_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "payload"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_cookie_consent_v_version_categories" ADD CONSTRAINT "_cookie_consent_v_version_categories_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_cookie_consent_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_cookie_consent_v_version_categories_locales" ADD CONSTRAINT "_cookie_consent_v_version_categories_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_cookie_consent_v_version_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_cookie_consent_v" ADD CONSTRAINT "_cookie_consent_v_version_policy_page_id_pages_id_fk" FOREIGN KEY ("version_policy_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_cookie_consent_v" ADD CONSTRAINT "_cookie_consent_v_version_policy_file_id_media_id_fk" FOREIGN KEY ("version_policy_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_cookie_consent_v" ADD CONSTRAINT "_cookie_consent_v_version_policy_division_id_divisions_id_fk" FOREIGN KEY ("version_policy_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_cookie_consent_v_locales" ADD CONSTRAINT "_cookie_consent_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_cookie_consent_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_cookie_consent_v_rels" ADD CONSTRAINT "_cookie_consent_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."_cookie_consent_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_cookie_consent_v_rels" ADD CONSTRAINT "_cookie_consent_v_rels_divisions_fk" FOREIGN KEY ("divisions_id") REFERENCES "payload"."divisions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_cookie_consent_v_rels" ADD CONSTRAINT "_cookie_consent_v_rels_insights_fk" FOREIGN KEY ("insights_id") REFERENCES "payload"."insights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_cookie_consent_v_rels" ADD CONSTRAINT "_cookie_consent_v_rels_jobs_fk" FOREIGN KEY ("jobs_id") REFERENCES "payload"."jobs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_cookie_consent_v_rels" ADD CONSTRAINT "_cookie_consent_v_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "payload"."projects"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_hero_field_order_idx" ON "payload"."pages_blocks_hero_field" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_field_parent_id_idx" ON "payload"."pages_blocks_hero_field" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_field_path_idx" ON "payload"."pages_blocks_hero_field" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_hero_field_locales_locale_parent_id_unique" ON "payload"."pages_blocks_hero_field_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_hero_field_locales_parent_id_idx" ON "payload"."pages_blocks_hero_field_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_split_images_order_idx" ON "payload"."pages_blocks_split_images" USING btree ("_order");
  CREATE INDEX "pages_blocks_split_images_parent_id_idx" ON "payload"."pages_blocks_split_images" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_split_images_image_idx" ON "payload"."pages_blocks_split_images" USING btree ("image_id");
  CREATE INDEX "pages_blocks_split_order_idx" ON "payload"."pages_blocks_split" USING btree ("_order");
  CREATE INDEX "pages_blocks_split_parent_id_idx" ON "payload"."pages_blocks_split" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_split_path_idx" ON "payload"."pages_blocks_split" USING btree ("_path");
  CREATE INDEX "pages_blocks_split_header_cta_header_cta_page_idx" ON "payload"."pages_blocks_split" USING btree ("header_cta_page_id");
  CREATE INDEX "pages_blocks_split_header_cta_header_cta_file_idx" ON "payload"."pages_blocks_split" USING btree ("header_cta_file_id");
  CREATE INDEX "pages_blocks_split_header_cta_header_cta_division_idx" ON "payload"."pages_blocks_split" USING btree ("header_cta_division_id");
  CREATE UNIQUE INDEX "pages_blocks_split_locales_locale_parent_id_unique" ON "payload"."pages_blocks_split_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_split_locales_parent_id_idx" ON "payload"."pages_blocks_split_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_intro_figures_order_idx" ON "payload"."pages_blocks_intro_figures" USING btree ("_order");
  CREATE INDEX "pages_blocks_intro_figures_parent_id_idx" ON "payload"."pages_blocks_intro_figures" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_intro_figures_stat_idx" ON "payload"."pages_blocks_intro_figures" USING btree ("stat_id");
  CREATE UNIQUE INDEX "pages_blocks_intro_figures_locales_locale_parent_id_unique" ON "payload"."pages_blocks_intro_figures_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_intro_figures_locales_parent_id_idx" ON "payload"."pages_blocks_intro_figures_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_intro_order_idx" ON "payload"."pages_blocks_intro" USING btree ("_order");
  CREATE INDEX "pages_blocks_intro_parent_id_idx" ON "payload"."pages_blocks_intro" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_intro_path_idx" ON "payload"."pages_blocks_intro" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_intro_locales_locale_parent_id_unique" ON "payload"."pages_blocks_intro_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_intro_locales_parent_id_idx" ON "payload"."pages_blocks_intro_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_tile_image_order_idx" ON "payload"."pages_blocks_tile_image" USING btree ("_order");
  CREATE INDEX "pages_blocks_tile_image_parent_id_idx" ON "payload"."pages_blocks_tile_image" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_tile_image_path_idx" ON "payload"."pages_blocks_tile_image" USING btree ("_path");
  CREATE INDEX "pages_blocks_tile_image_image_idx" ON "payload"."pages_blocks_tile_image" USING btree ("image_id");
  CREATE INDEX "pages_blocks_tile_image_mobile_image_idx" ON "payload"."pages_blocks_tile_image" USING btree ("mobile_image_id");
  CREATE INDEX "pages_blocks_pictures_images_order_idx" ON "payload"."pages_blocks_pictures_images" USING btree ("_order");
  CREATE INDEX "pages_blocks_pictures_images_parent_id_idx" ON "payload"."pages_blocks_pictures_images" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_pictures_images_image_idx" ON "payload"."pages_blocks_pictures_images" USING btree ("image_id");
  CREATE INDEX "pages_blocks_pictures_order_idx" ON "payload"."pages_blocks_pictures" USING btree ("_order");
  CREATE INDEX "pages_blocks_pictures_parent_id_idx" ON "payload"."pages_blocks_pictures" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_pictures_path_idx" ON "payload"."pages_blocks_pictures" USING btree ("_path");
  CREATE INDEX "pages_blocks_rich_text_order_idx" ON "payload"."pages_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "pages_blocks_rich_text_parent_id_idx" ON "payload"."pages_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_rich_text_path_idx" ON "payload"."pages_blocks_rich_text" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_rich_text_locales_locale_parent_id_unique" ON "payload"."pages_blocks_rich_text_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_rich_text_locales_parent_id_idx" ON "payload"."pages_blocks_rich_text_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_stat_groups_groups_figures_order_idx" ON "payload"."pages_blocks_stat_groups_groups_figures" USING btree ("_order");
  CREATE INDEX "pages_blocks_stat_groups_groups_figures_parent_id_idx" ON "payload"."pages_blocks_stat_groups_groups_figures" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_stat_groups_groups_figures_stat_idx" ON "payload"."pages_blocks_stat_groups_groups_figures" USING btree ("stat_id");
  CREATE UNIQUE INDEX "pages_blocks_stat_groups_groups_figures_locales_locale_paren" ON "payload"."pages_blocks_stat_groups_groups_figures_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_stat_groups_groups_figures_locales_parent_i_idx" ON "payload"."pages_blocks_stat_groups_groups_figures_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_stat_groups_groups_order_idx" ON "payload"."pages_blocks_stat_groups_groups" USING btree ("_order");
  CREATE INDEX "pages_blocks_stat_groups_groups_parent_id_idx" ON "payload"."pages_blocks_stat_groups_groups" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_stat_groups_groups_locales_locale_parent_id_uni" ON "payload"."pages_blocks_stat_groups_groups_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_stat_groups_groups_locales_parent_id_idx" ON "payload"."pages_blocks_stat_groups_groups_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_stat_groups_order_idx" ON "payload"."pages_blocks_stat_groups" USING btree ("_order");
  CREATE INDEX "pages_blocks_stat_groups_parent_id_idx" ON "payload"."pages_blocks_stat_groups" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_stat_groups_path_idx" ON "payload"."pages_blocks_stat_groups" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_stat_groups_locales_locale_parent_id_unique" ON "payload"."pages_blocks_stat_groups_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_stat_groups_locales_parent_id_idx" ON "payload"."pages_blocks_stat_groups_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_figure_grid_items_order_idx" ON "payload"."pages_blocks_figure_grid_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_figure_grid_items_parent_id_idx" ON "payload"."pages_blocks_figure_grid_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_figure_grid_items_stat_idx" ON "payload"."pages_blocks_figure_grid_items" USING btree ("stat_id");
  CREATE UNIQUE INDEX "pages_blocks_figure_grid_items_locales_locale_parent_id_uniq" ON "payload"."pages_blocks_figure_grid_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_figure_grid_items_locales_parent_id_idx" ON "payload"."pages_blocks_figure_grid_items_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_figure_grid_order_idx" ON "payload"."pages_blocks_figure_grid" USING btree ("_order");
  CREATE INDEX "pages_blocks_figure_grid_parent_id_idx" ON "payload"."pages_blocks_figure_grid" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_figure_grid_path_idx" ON "payload"."pages_blocks_figure_grid" USING btree ("_path");
  CREATE INDEX "pages_blocks_figure_grid_header_cta_header_cta_page_idx" ON "payload"."pages_blocks_figure_grid" USING btree ("header_cta_page_id");
  CREATE INDEX "pages_blocks_figure_grid_header_cta_header_cta_file_idx" ON "payload"."pages_blocks_figure_grid" USING btree ("header_cta_file_id");
  CREATE INDEX "pages_blocks_figure_grid_header_cta_header_cta_division_idx" ON "payload"."pages_blocks_figure_grid" USING btree ("header_cta_division_id");
  CREATE UNIQUE INDEX "pages_blocks_figure_grid_locales_locale_parent_id_unique" ON "payload"."pages_blocks_figure_grid_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_figure_grid_locales_parent_id_idx" ON "payload"."pages_blocks_figure_grid_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_numbered_list_items_order_idx" ON "payload"."pages_blocks_numbered_list_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_numbered_list_items_parent_id_idx" ON "payload"."pages_blocks_numbered_list_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_numbered_list_items_locales_locale_parent_id_un" ON "payload"."pages_blocks_numbered_list_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_numbered_list_items_locales_parent_id_idx" ON "payload"."pages_blocks_numbered_list_items_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_numbered_list_order_idx" ON "payload"."pages_blocks_numbered_list" USING btree ("_order");
  CREATE INDEX "pages_blocks_numbered_list_parent_id_idx" ON "payload"."pages_blocks_numbered_list" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_numbered_list_path_idx" ON "payload"."pages_blocks_numbered_list" USING btree ("_path");
  CREATE INDEX "pages_blocks_numbered_list_header_cta_header_cta_page_idx" ON "payload"."pages_blocks_numbered_list" USING btree ("header_cta_page_id");
  CREATE INDEX "pages_blocks_numbered_list_header_cta_header_cta_file_idx" ON "payload"."pages_blocks_numbered_list" USING btree ("header_cta_file_id");
  CREATE INDEX "pages_blocks_numbered_list_header_cta_header_cta_divisio_idx" ON "payload"."pages_blocks_numbered_list" USING btree ("header_cta_division_id");
  CREATE UNIQUE INDEX "pages_blocks_numbered_list_locales_locale_parent_id_unique" ON "payload"."pages_blocks_numbered_list_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_numbered_list_locales_parent_id_idx" ON "payload"."pages_blocks_numbered_list_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_row_list_rows_order_idx" ON "payload"."pages_blocks_row_list_rows" USING btree ("_order");
  CREATE INDEX "pages_blocks_row_list_rows_parent_id_idx" ON "payload"."pages_blocks_row_list_rows" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_row_list_rows_locales_locale_parent_id_unique" ON "payload"."pages_blocks_row_list_rows_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_row_list_rows_locales_parent_id_idx" ON "payload"."pages_blocks_row_list_rows_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_row_list_order_idx" ON "payload"."pages_blocks_row_list" USING btree ("_order");
  CREATE INDEX "pages_blocks_row_list_parent_id_idx" ON "payload"."pages_blocks_row_list" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_row_list_path_idx" ON "payload"."pages_blocks_row_list" USING btree ("_path");
  CREATE INDEX "pages_blocks_row_list_header_cta_header_cta_page_idx" ON "payload"."pages_blocks_row_list" USING btree ("header_cta_page_id");
  CREATE INDEX "pages_blocks_row_list_header_cta_header_cta_file_idx" ON "payload"."pages_blocks_row_list" USING btree ("header_cta_file_id");
  CREATE INDEX "pages_blocks_row_list_header_cta_header_cta_division_idx" ON "payload"."pages_blocks_row_list" USING btree ("header_cta_division_id");
  CREATE UNIQUE INDEX "pages_blocks_row_list_locales_locale_parent_id_unique" ON "payload"."pages_blocks_row_list_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_row_list_locales_parent_id_idx" ON "payload"."pages_blocks_row_list_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_item_grid_items_order_idx" ON "payload"."pages_blocks_item_grid_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_item_grid_items_parent_id_idx" ON "payload"."pages_blocks_item_grid_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_item_grid_items_image_idx" ON "payload"."pages_blocks_item_grid_items" USING btree ("image_id");
  CREATE UNIQUE INDEX "pages_blocks_item_grid_items_locales_locale_parent_id_unique" ON "payload"."pages_blocks_item_grid_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_item_grid_items_locales_parent_id_idx" ON "payload"."pages_blocks_item_grid_items_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_item_grid_order_idx" ON "payload"."pages_blocks_item_grid" USING btree ("_order");
  CREATE INDEX "pages_blocks_item_grid_parent_id_idx" ON "payload"."pages_blocks_item_grid" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_item_grid_path_idx" ON "payload"."pages_blocks_item_grid" USING btree ("_path");
  CREATE INDEX "pages_blocks_item_grid_header_cta_header_cta_page_idx" ON "payload"."pages_blocks_item_grid" USING btree ("header_cta_page_id");
  CREATE INDEX "pages_blocks_item_grid_header_cta_header_cta_file_idx" ON "payload"."pages_blocks_item_grid" USING btree ("header_cta_file_id");
  CREATE INDEX "pages_blocks_item_grid_header_cta_header_cta_division_idx" ON "payload"."pages_blocks_item_grid" USING btree ("header_cta_division_id");
  CREATE UNIQUE INDEX "pages_blocks_item_grid_locales_locale_parent_id_unique" ON "payload"."pages_blocks_item_grid_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_item_grid_locales_parent_id_idx" ON "payload"."pages_blocks_item_grid_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_timeline_order_idx" ON "payload"."pages_blocks_timeline" USING btree ("_order");
  CREATE INDEX "pages_blocks_timeline_parent_id_idx" ON "payload"."pages_blocks_timeline" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_timeline_path_idx" ON "payload"."pages_blocks_timeline" USING btree ("_path");
  CREATE INDEX "pages_blocks_timeline_header_cta_header_cta_page_idx" ON "payload"."pages_blocks_timeline" USING btree ("header_cta_page_id");
  CREATE INDEX "pages_blocks_timeline_header_cta_header_cta_file_idx" ON "payload"."pages_blocks_timeline" USING btree ("header_cta_file_id");
  CREATE INDEX "pages_blocks_timeline_header_cta_header_cta_division_idx" ON "payload"."pages_blocks_timeline" USING btree ("header_cta_division_id");
  CREATE UNIQUE INDEX "pages_blocks_timeline_locales_locale_parent_id_unique" ON "payload"."pages_blocks_timeline_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_timeline_locales_parent_id_idx" ON "payload"."pages_blocks_timeline_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_leaders_slider_order_idx" ON "payload"."pages_blocks_leaders_slider" USING btree ("_order");
  CREATE INDEX "pages_blocks_leaders_slider_parent_id_idx" ON "payload"."pages_blocks_leaders_slider" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_leaders_slider_path_idx" ON "payload"."pages_blocks_leaders_slider" USING btree ("_path");
  CREATE INDEX "pages_blocks_leaders_slider_header_cta_header_cta_page_idx" ON "payload"."pages_blocks_leaders_slider" USING btree ("header_cta_page_id");
  CREATE INDEX "pages_blocks_leaders_slider_header_cta_header_cta_file_idx" ON "payload"."pages_blocks_leaders_slider" USING btree ("header_cta_file_id");
  CREATE INDEX "pages_blocks_leaders_slider_header_cta_header_cta_divisi_idx" ON "payload"."pages_blocks_leaders_slider" USING btree ("header_cta_division_id");
  CREATE UNIQUE INDEX "pages_blocks_leaders_slider_locales_locale_parent_id_unique" ON "payload"."pages_blocks_leaders_slider_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_leaders_slider_locales_parent_id_idx" ON "payload"."pages_blocks_leaders_slider_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_insights_grid_order_idx" ON "payload"."pages_blocks_insights_grid" USING btree ("_order");
  CREATE INDEX "pages_blocks_insights_grid_parent_id_idx" ON "payload"."pages_blocks_insights_grid" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_insights_grid_path_idx" ON "payload"."pages_blocks_insights_grid" USING btree ("_path");
  CREATE INDEX "pages_blocks_insights_grid_header_cta_header_cta_page_idx" ON "payload"."pages_blocks_insights_grid" USING btree ("header_cta_page_id");
  CREATE INDEX "pages_blocks_insights_grid_header_cta_header_cta_file_idx" ON "payload"."pages_blocks_insights_grid" USING btree ("header_cta_file_id");
  CREATE INDEX "pages_blocks_insights_grid_header_cta_header_cta_divisio_idx" ON "payload"."pages_blocks_insights_grid" USING btree ("header_cta_division_id");
  CREATE INDEX "pages_blocks_insights_grid_division_idx" ON "payload"."pages_blocks_insights_grid" USING btree ("division_id");
  CREATE UNIQUE INDEX "pages_blocks_insights_grid_locales_locale_parent_id_unique" ON "payload"."pages_blocks_insights_grid_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_insights_grid_locales_parent_id_idx" ON "payload"."pages_blocks_insights_grid_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_jobs_list_order_idx" ON "payload"."pages_blocks_jobs_list" USING btree ("_order");
  CREATE INDEX "pages_blocks_jobs_list_parent_id_idx" ON "payload"."pages_blocks_jobs_list" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_jobs_list_path_idx" ON "payload"."pages_blocks_jobs_list" USING btree ("_path");
  CREATE INDEX "pages_blocks_jobs_list_header_cta_header_cta_page_idx" ON "payload"."pages_blocks_jobs_list" USING btree ("header_cta_page_id");
  CREATE INDEX "pages_blocks_jobs_list_header_cta_header_cta_file_idx" ON "payload"."pages_blocks_jobs_list" USING btree ("header_cta_file_id");
  CREATE INDEX "pages_blocks_jobs_list_header_cta_header_cta_division_idx" ON "payload"."pages_blocks_jobs_list" USING btree ("header_cta_division_id");
  CREATE INDEX "pages_blocks_jobs_list_division_idx" ON "payload"."pages_blocks_jobs_list" USING btree ("division_id");
  CREATE UNIQUE INDEX "pages_blocks_jobs_list_locales_locale_parent_id_unique" ON "payload"."pages_blocks_jobs_list_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_jobs_list_locales_parent_id_idx" ON "payload"."pages_blocks_jobs_list_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_downloads_list_order_idx" ON "payload"."pages_blocks_downloads_list" USING btree ("_order");
  CREATE INDEX "pages_blocks_downloads_list_parent_id_idx" ON "payload"."pages_blocks_downloads_list" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_downloads_list_path_idx" ON "payload"."pages_blocks_downloads_list" USING btree ("_path");
  CREATE INDEX "pages_blocks_downloads_list_header_cta_header_cta_page_idx" ON "payload"."pages_blocks_downloads_list" USING btree ("header_cta_page_id");
  CREATE INDEX "pages_blocks_downloads_list_header_cta_header_cta_file_idx" ON "payload"."pages_blocks_downloads_list" USING btree ("header_cta_file_id");
  CREATE INDEX "pages_blocks_downloads_list_header_cta_header_cta_divisi_idx" ON "payload"."pages_blocks_downloads_list" USING btree ("header_cta_division_id");
  CREATE INDEX "pages_blocks_downloads_list_division_idx" ON "payload"."pages_blocks_downloads_list" USING btree ("division_id");
  CREATE UNIQUE INDEX "pages_blocks_downloads_list_locales_locale_parent_id_unique" ON "payload"."pages_blocks_downloads_list_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_downloads_list_locales_parent_id_idx" ON "payload"."pages_blocks_downloads_list_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_cta_band_ctas_order_idx" ON "payload"."pages_blocks_cta_band_ctas" USING btree ("_order");
  CREATE INDEX "pages_blocks_cta_band_ctas_parent_id_idx" ON "payload"."pages_blocks_cta_band_ctas" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_cta_band_ctas_cta_cta_page_idx" ON "payload"."pages_blocks_cta_band_ctas" USING btree ("cta_page_id");
  CREATE INDEX "pages_blocks_cta_band_ctas_cta_cta_file_idx" ON "payload"."pages_blocks_cta_band_ctas" USING btree ("cta_file_id");
  CREATE INDEX "pages_blocks_cta_band_ctas_cta_cta_division_idx" ON "payload"."pages_blocks_cta_band_ctas" USING btree ("cta_division_id");
  CREATE UNIQUE INDEX "pages_blocks_cta_band_ctas_locales_locale_parent_id_unique" ON "payload"."pages_blocks_cta_band_ctas_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_cta_band_ctas_locales_parent_id_idx" ON "payload"."pages_blocks_cta_band_ctas_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_cta_band_order_idx" ON "payload"."pages_blocks_cta_band" USING btree ("_order");
  CREATE INDEX "pages_blocks_cta_band_parent_id_idx" ON "payload"."pages_blocks_cta_band" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_cta_band_path_idx" ON "payload"."pages_blocks_cta_band" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_cta_band_locales_locale_parent_id_unique" ON "payload"."pages_blocks_cta_band_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_cta_band_locales_parent_id_idx" ON "payload"."pages_blocks_cta_band_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_enquiry_band_order_idx" ON "payload"."pages_blocks_enquiry_band" USING btree ("_order");
  CREATE INDEX "pages_blocks_enquiry_band_parent_id_idx" ON "payload"."pages_blocks_enquiry_band" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_enquiry_band_path_idx" ON "payload"."pages_blocks_enquiry_band" USING btree ("_path");
  CREATE INDEX "pages_blocks_enquiry_band_form_idx" ON "payload"."pages_blocks_enquiry_band" USING btree ("form_id");
  CREATE UNIQUE INDEX "pages_blocks_enquiry_band_locales_locale_parent_id_unique" ON "payload"."pages_blocks_enquiry_band_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_enquiry_band_locales_parent_id_idx" ON "payload"."pages_blocks_enquiry_band_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_contact_block_order_idx" ON "payload"."pages_blocks_contact_block" USING btree ("_order");
  CREATE INDEX "pages_blocks_contact_block_parent_id_idx" ON "payload"."pages_blocks_contact_block" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_contact_block_path_idx" ON "payload"."pages_blocks_contact_block" USING btree ("_path");
  CREATE INDEX "pages_blocks_contact_block_form_idx" ON "payload"."pages_blocks_contact_block" USING btree ("form_id");
  CREATE UNIQUE INDEX "pages_blocks_contact_block_locales_locale_parent_id_unique" ON "payload"."pages_blocks_contact_block_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_contact_block_locales_parent_id_idx" ON "payload"."pages_blocks_contact_block_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_careers_band_order_idx" ON "payload"."pages_blocks_careers_band" USING btree ("_order");
  CREATE INDEX "pages_blocks_careers_band_parent_id_idx" ON "payload"."pages_blocks_careers_band" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_careers_band_path_idx" ON "payload"."pages_blocks_careers_band" USING btree ("_path");
  CREATE INDEX "pages_blocks_careers_band_header_cta_header_cta_page_idx" ON "payload"."pages_blocks_careers_band" USING btree ("header_cta_page_id");
  CREATE INDEX "pages_blocks_careers_band_header_cta_header_cta_file_idx" ON "payload"."pages_blocks_careers_band" USING btree ("header_cta_file_id");
  CREATE INDEX "pages_blocks_careers_band_header_cta_header_cta_division_idx" ON "payload"."pages_blocks_careers_band" USING btree ("header_cta_division_id");
  CREATE UNIQUE INDEX "pages_blocks_careers_band_locales_locale_parent_id_unique" ON "payload"."pages_blocks_careers_band_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_careers_band_locales_parent_id_idx" ON "payload"."pages_blocks_careers_band_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_careers_apply_order_idx" ON "payload"."pages_blocks_careers_apply" USING btree ("_order");
  CREATE INDEX "pages_blocks_careers_apply_parent_id_idx" ON "payload"."pages_blocks_careers_apply" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_careers_apply_path_idx" ON "payload"."pages_blocks_careers_apply" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_careers_apply_locales_locale_parent_id_unique" ON "payload"."pages_blocks_careers_apply_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_careers_apply_locales_parent_id_idx" ON "payload"."pages_blocks_careers_apply_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_breadcrumbs_order_idx" ON "payload"."pages_breadcrumbs" USING btree ("_order");
  CREATE INDEX "pages_breadcrumbs_parent_id_idx" ON "payload"."pages_breadcrumbs" USING btree ("_parent_id");
  CREATE INDEX "pages_breadcrumbs_locale_idx" ON "payload"."pages_breadcrumbs" USING btree ("_locale");
  CREATE INDEX "pages_breadcrumbs_doc_idx" ON "payload"."pages_breadcrumbs" USING btree ("doc_id");
  CREATE INDEX "pages_parent_idx" ON "payload"."pages" USING btree ("parent_id");
  CREATE INDEX "pages_updated_at_idx" ON "payload"."pages" USING btree ("updated_at");
  CREATE INDEX "pages_created_at_idx" ON "payload"."pages" USING btree ("created_at");
  CREATE INDEX "pages__status_idx" ON "payload"."pages" USING btree ("_status");
  CREATE INDEX "pages_meta_meta_image_idx" ON "payload"."pages_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "pages_slug_idx" ON "payload"."pages_locales" USING btree ("slug","_locale");
  CREATE UNIQUE INDEX "pages_locales_locale_parent_id_unique" ON "payload"."pages_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_locales_parent_id_idx" ON "payload"."pages_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_rels_order_idx" ON "payload"."pages_rels" USING btree ("order");
  CREATE INDEX "pages_rels_parent_idx" ON "payload"."pages_rels" USING btree ("parent_id");
  CREATE INDEX "pages_rels_path_idx" ON "payload"."pages_rels" USING btree ("path");
  CREATE INDEX "pages_rels_divisions_id_idx" ON "payload"."pages_rels" USING btree ("divisions_id");
  CREATE INDEX "pages_rels_insights_id_idx" ON "payload"."pages_rels" USING btree ("insights_id");
  CREATE INDEX "pages_rels_jobs_id_idx" ON "payload"."pages_rels" USING btree ("jobs_id");
  CREATE INDEX "pages_rels_projects_id_idx" ON "payload"."pages_rels" USING btree ("projects_id");
  CREATE INDEX "_pages_v_blocks_hero_field_order_idx" ON "payload"."_pages_v_blocks_hero_field" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_hero_field_parent_id_idx" ON "payload"."_pages_v_blocks_hero_field" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_hero_field_path_idx" ON "payload"."_pages_v_blocks_hero_field" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_hero_field_locales_locale_parent_id_unique" ON "payload"."_pages_v_blocks_hero_field_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_hero_field_locales_parent_id_idx" ON "payload"."_pages_v_blocks_hero_field_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_split_images_order_idx" ON "payload"."_pages_v_blocks_split_images" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_split_images_parent_id_idx" ON "payload"."_pages_v_blocks_split_images" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_split_images_image_idx" ON "payload"."_pages_v_blocks_split_images" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_split_order_idx" ON "payload"."_pages_v_blocks_split" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_split_parent_id_idx" ON "payload"."_pages_v_blocks_split" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_split_path_idx" ON "payload"."_pages_v_blocks_split" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_split_header_cta_header_cta_page_idx" ON "payload"."_pages_v_blocks_split" USING btree ("header_cta_page_id");
  CREATE INDEX "_pages_v_blocks_split_header_cta_header_cta_file_idx" ON "payload"."_pages_v_blocks_split" USING btree ("header_cta_file_id");
  CREATE INDEX "_pages_v_blocks_split_header_cta_header_cta_division_idx" ON "payload"."_pages_v_blocks_split" USING btree ("header_cta_division_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_split_locales_locale_parent_id_unique" ON "payload"."_pages_v_blocks_split_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_split_locales_parent_id_idx" ON "payload"."_pages_v_blocks_split_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_intro_figures_order_idx" ON "payload"."_pages_v_blocks_intro_figures" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_intro_figures_parent_id_idx" ON "payload"."_pages_v_blocks_intro_figures" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_intro_figures_stat_idx" ON "payload"."_pages_v_blocks_intro_figures" USING btree ("stat_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_intro_figures_locales_locale_parent_id_uniqu" ON "payload"."_pages_v_blocks_intro_figures_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_intro_figures_locales_parent_id_idx" ON "payload"."_pages_v_blocks_intro_figures_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_intro_order_idx" ON "payload"."_pages_v_blocks_intro" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_intro_parent_id_idx" ON "payload"."_pages_v_blocks_intro" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_intro_path_idx" ON "payload"."_pages_v_blocks_intro" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_intro_locales_locale_parent_id_unique" ON "payload"."_pages_v_blocks_intro_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_intro_locales_parent_id_idx" ON "payload"."_pages_v_blocks_intro_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_tile_image_order_idx" ON "payload"."_pages_v_blocks_tile_image" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_tile_image_parent_id_idx" ON "payload"."_pages_v_blocks_tile_image" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_tile_image_path_idx" ON "payload"."_pages_v_blocks_tile_image" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_tile_image_image_idx" ON "payload"."_pages_v_blocks_tile_image" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_tile_image_mobile_image_idx" ON "payload"."_pages_v_blocks_tile_image" USING btree ("mobile_image_id");
  CREATE INDEX "_pages_v_blocks_pictures_images_order_idx" ON "payload"."_pages_v_blocks_pictures_images" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_pictures_images_parent_id_idx" ON "payload"."_pages_v_blocks_pictures_images" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_pictures_images_image_idx" ON "payload"."_pages_v_blocks_pictures_images" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_pictures_order_idx" ON "payload"."_pages_v_blocks_pictures" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_pictures_parent_id_idx" ON "payload"."_pages_v_blocks_pictures" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_pictures_path_idx" ON "payload"."_pages_v_blocks_pictures" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_rich_text_order_idx" ON "payload"."_pages_v_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_rich_text_parent_id_idx" ON "payload"."_pages_v_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_rich_text_path_idx" ON "payload"."_pages_v_blocks_rich_text" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_rich_text_locales_locale_parent_id_unique" ON "payload"."_pages_v_blocks_rich_text_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_rich_text_locales_parent_id_idx" ON "payload"."_pages_v_blocks_rich_text_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_stat_groups_groups_figures_order_idx" ON "payload"."_pages_v_blocks_stat_groups_groups_figures" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_stat_groups_groups_figures_parent_id_idx" ON "payload"."_pages_v_blocks_stat_groups_groups_figures" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_stat_groups_groups_figures_stat_idx" ON "payload"."_pages_v_blocks_stat_groups_groups_figures" USING btree ("stat_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_stat_groups_groups_figures_locales_locale_pa" ON "payload"."_pages_v_blocks_stat_groups_groups_figures_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_stat_groups_groups_figures_locales_paren_idx" ON "payload"."_pages_v_blocks_stat_groups_groups_figures_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_stat_groups_groups_order_idx" ON "payload"."_pages_v_blocks_stat_groups_groups" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_stat_groups_groups_parent_id_idx" ON "payload"."_pages_v_blocks_stat_groups_groups" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_stat_groups_groups_locales_locale_parent_id_" ON "payload"."_pages_v_blocks_stat_groups_groups_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_stat_groups_groups_locales_parent_id_idx" ON "payload"."_pages_v_blocks_stat_groups_groups_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_stat_groups_order_idx" ON "payload"."_pages_v_blocks_stat_groups" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_stat_groups_parent_id_idx" ON "payload"."_pages_v_blocks_stat_groups" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_stat_groups_path_idx" ON "payload"."_pages_v_blocks_stat_groups" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_stat_groups_locales_locale_parent_id_unique" ON "payload"."_pages_v_blocks_stat_groups_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_stat_groups_locales_parent_id_idx" ON "payload"."_pages_v_blocks_stat_groups_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_figure_grid_items_order_idx" ON "payload"."_pages_v_blocks_figure_grid_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_figure_grid_items_parent_id_idx" ON "payload"."_pages_v_blocks_figure_grid_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_figure_grid_items_stat_idx" ON "payload"."_pages_v_blocks_figure_grid_items" USING btree ("stat_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_figure_grid_items_locales_locale_parent_id_u" ON "payload"."_pages_v_blocks_figure_grid_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_figure_grid_items_locales_parent_id_idx" ON "payload"."_pages_v_blocks_figure_grid_items_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_figure_grid_order_idx" ON "payload"."_pages_v_blocks_figure_grid" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_figure_grid_parent_id_idx" ON "payload"."_pages_v_blocks_figure_grid" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_figure_grid_path_idx" ON "payload"."_pages_v_blocks_figure_grid" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_figure_grid_header_cta_header_cta_page_idx" ON "payload"."_pages_v_blocks_figure_grid" USING btree ("header_cta_page_id");
  CREATE INDEX "_pages_v_blocks_figure_grid_header_cta_header_cta_file_idx" ON "payload"."_pages_v_blocks_figure_grid" USING btree ("header_cta_file_id");
  CREATE INDEX "_pages_v_blocks_figure_grid_header_cta_header_cta_divisi_idx" ON "payload"."_pages_v_blocks_figure_grid" USING btree ("header_cta_division_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_figure_grid_locales_locale_parent_id_unique" ON "payload"."_pages_v_blocks_figure_grid_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_figure_grid_locales_parent_id_idx" ON "payload"."_pages_v_blocks_figure_grid_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_numbered_list_items_order_idx" ON "payload"."_pages_v_blocks_numbered_list_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_numbered_list_items_parent_id_idx" ON "payload"."_pages_v_blocks_numbered_list_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_numbered_list_items_locales_locale_parent_id" ON "payload"."_pages_v_blocks_numbered_list_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_numbered_list_items_locales_parent_id_idx" ON "payload"."_pages_v_blocks_numbered_list_items_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_numbered_list_order_idx" ON "payload"."_pages_v_blocks_numbered_list" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_numbered_list_parent_id_idx" ON "payload"."_pages_v_blocks_numbered_list" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_numbered_list_path_idx" ON "payload"."_pages_v_blocks_numbered_list" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_numbered_list_header_cta_header_cta_page_idx" ON "payload"."_pages_v_blocks_numbered_list" USING btree ("header_cta_page_id");
  CREATE INDEX "_pages_v_blocks_numbered_list_header_cta_header_cta_file_idx" ON "payload"."_pages_v_blocks_numbered_list" USING btree ("header_cta_file_id");
  CREATE INDEX "_pages_v_blocks_numbered_list_header_cta_header_cta_divi_idx" ON "payload"."_pages_v_blocks_numbered_list" USING btree ("header_cta_division_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_numbered_list_locales_locale_parent_id_uniqu" ON "payload"."_pages_v_blocks_numbered_list_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_numbered_list_locales_parent_id_idx" ON "payload"."_pages_v_blocks_numbered_list_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_row_list_rows_order_idx" ON "payload"."_pages_v_blocks_row_list_rows" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_row_list_rows_parent_id_idx" ON "payload"."_pages_v_blocks_row_list_rows" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_row_list_rows_locales_locale_parent_id_uniqu" ON "payload"."_pages_v_blocks_row_list_rows_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_row_list_rows_locales_parent_id_idx" ON "payload"."_pages_v_blocks_row_list_rows_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_row_list_order_idx" ON "payload"."_pages_v_blocks_row_list" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_row_list_parent_id_idx" ON "payload"."_pages_v_blocks_row_list" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_row_list_path_idx" ON "payload"."_pages_v_blocks_row_list" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_row_list_header_cta_header_cta_page_idx" ON "payload"."_pages_v_blocks_row_list" USING btree ("header_cta_page_id");
  CREATE INDEX "_pages_v_blocks_row_list_header_cta_header_cta_file_idx" ON "payload"."_pages_v_blocks_row_list" USING btree ("header_cta_file_id");
  CREATE INDEX "_pages_v_blocks_row_list_header_cta_header_cta_division_idx" ON "payload"."_pages_v_blocks_row_list" USING btree ("header_cta_division_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_row_list_locales_locale_parent_id_unique" ON "payload"."_pages_v_blocks_row_list_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_row_list_locales_parent_id_idx" ON "payload"."_pages_v_blocks_row_list_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_item_grid_items_order_idx" ON "payload"."_pages_v_blocks_item_grid_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_item_grid_items_parent_id_idx" ON "payload"."_pages_v_blocks_item_grid_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_item_grid_items_image_idx" ON "payload"."_pages_v_blocks_item_grid_items" USING btree ("image_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_item_grid_items_locales_locale_parent_id_uni" ON "payload"."_pages_v_blocks_item_grid_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_item_grid_items_locales_parent_id_idx" ON "payload"."_pages_v_blocks_item_grid_items_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_item_grid_order_idx" ON "payload"."_pages_v_blocks_item_grid" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_item_grid_parent_id_idx" ON "payload"."_pages_v_blocks_item_grid" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_item_grid_path_idx" ON "payload"."_pages_v_blocks_item_grid" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_item_grid_header_cta_header_cta_page_idx" ON "payload"."_pages_v_blocks_item_grid" USING btree ("header_cta_page_id");
  CREATE INDEX "_pages_v_blocks_item_grid_header_cta_header_cta_file_idx" ON "payload"."_pages_v_blocks_item_grid" USING btree ("header_cta_file_id");
  CREATE INDEX "_pages_v_blocks_item_grid_header_cta_header_cta_division_idx" ON "payload"."_pages_v_blocks_item_grid" USING btree ("header_cta_division_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_item_grid_locales_locale_parent_id_unique" ON "payload"."_pages_v_blocks_item_grid_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_item_grid_locales_parent_id_idx" ON "payload"."_pages_v_blocks_item_grid_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_timeline_order_idx" ON "payload"."_pages_v_blocks_timeline" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_timeline_parent_id_idx" ON "payload"."_pages_v_blocks_timeline" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_timeline_path_idx" ON "payload"."_pages_v_blocks_timeline" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_timeline_header_cta_header_cta_page_idx" ON "payload"."_pages_v_blocks_timeline" USING btree ("header_cta_page_id");
  CREATE INDEX "_pages_v_blocks_timeline_header_cta_header_cta_file_idx" ON "payload"."_pages_v_blocks_timeline" USING btree ("header_cta_file_id");
  CREATE INDEX "_pages_v_blocks_timeline_header_cta_header_cta_division_idx" ON "payload"."_pages_v_blocks_timeline" USING btree ("header_cta_division_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_timeline_locales_locale_parent_id_unique" ON "payload"."_pages_v_blocks_timeline_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_timeline_locales_parent_id_idx" ON "payload"."_pages_v_blocks_timeline_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_leaders_slider_order_idx" ON "payload"."_pages_v_blocks_leaders_slider" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_leaders_slider_parent_id_idx" ON "payload"."_pages_v_blocks_leaders_slider" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_leaders_slider_path_idx" ON "payload"."_pages_v_blocks_leaders_slider" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_leaders_slider_header_cta_header_cta_pag_idx" ON "payload"."_pages_v_blocks_leaders_slider" USING btree ("header_cta_page_id");
  CREATE INDEX "_pages_v_blocks_leaders_slider_header_cta_header_cta_fil_idx" ON "payload"."_pages_v_blocks_leaders_slider" USING btree ("header_cta_file_id");
  CREATE INDEX "_pages_v_blocks_leaders_slider_header_cta_header_cta_div_idx" ON "payload"."_pages_v_blocks_leaders_slider" USING btree ("header_cta_division_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_leaders_slider_locales_locale_parent_id_uniq" ON "payload"."_pages_v_blocks_leaders_slider_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_leaders_slider_locales_parent_id_idx" ON "payload"."_pages_v_blocks_leaders_slider_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_insights_grid_order_idx" ON "payload"."_pages_v_blocks_insights_grid" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_insights_grid_parent_id_idx" ON "payload"."_pages_v_blocks_insights_grid" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_insights_grid_path_idx" ON "payload"."_pages_v_blocks_insights_grid" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_insights_grid_header_cta_header_cta_page_idx" ON "payload"."_pages_v_blocks_insights_grid" USING btree ("header_cta_page_id");
  CREATE INDEX "_pages_v_blocks_insights_grid_header_cta_header_cta_file_idx" ON "payload"."_pages_v_blocks_insights_grid" USING btree ("header_cta_file_id");
  CREATE INDEX "_pages_v_blocks_insights_grid_header_cta_header_cta_divi_idx" ON "payload"."_pages_v_blocks_insights_grid" USING btree ("header_cta_division_id");
  CREATE INDEX "_pages_v_blocks_insights_grid_division_idx" ON "payload"."_pages_v_blocks_insights_grid" USING btree ("division_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_insights_grid_locales_locale_parent_id_uniqu" ON "payload"."_pages_v_blocks_insights_grid_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_insights_grid_locales_parent_id_idx" ON "payload"."_pages_v_blocks_insights_grid_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_jobs_list_order_idx" ON "payload"."_pages_v_blocks_jobs_list" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_jobs_list_parent_id_idx" ON "payload"."_pages_v_blocks_jobs_list" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_jobs_list_path_idx" ON "payload"."_pages_v_blocks_jobs_list" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_jobs_list_header_cta_header_cta_page_idx" ON "payload"."_pages_v_blocks_jobs_list" USING btree ("header_cta_page_id");
  CREATE INDEX "_pages_v_blocks_jobs_list_header_cta_header_cta_file_idx" ON "payload"."_pages_v_blocks_jobs_list" USING btree ("header_cta_file_id");
  CREATE INDEX "_pages_v_blocks_jobs_list_header_cta_header_cta_division_idx" ON "payload"."_pages_v_blocks_jobs_list" USING btree ("header_cta_division_id");
  CREATE INDEX "_pages_v_blocks_jobs_list_division_idx" ON "payload"."_pages_v_blocks_jobs_list" USING btree ("division_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_jobs_list_locales_locale_parent_id_unique" ON "payload"."_pages_v_blocks_jobs_list_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_jobs_list_locales_parent_id_idx" ON "payload"."_pages_v_blocks_jobs_list_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_downloads_list_order_idx" ON "payload"."_pages_v_blocks_downloads_list" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_downloads_list_parent_id_idx" ON "payload"."_pages_v_blocks_downloads_list" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_downloads_list_path_idx" ON "payload"."_pages_v_blocks_downloads_list" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_downloads_list_header_cta_header_cta_pag_idx" ON "payload"."_pages_v_blocks_downloads_list" USING btree ("header_cta_page_id");
  CREATE INDEX "_pages_v_blocks_downloads_list_header_cta_header_cta_fil_idx" ON "payload"."_pages_v_blocks_downloads_list" USING btree ("header_cta_file_id");
  CREATE INDEX "_pages_v_blocks_downloads_list_header_cta_header_cta_div_idx" ON "payload"."_pages_v_blocks_downloads_list" USING btree ("header_cta_division_id");
  CREATE INDEX "_pages_v_blocks_downloads_list_division_idx" ON "payload"."_pages_v_blocks_downloads_list" USING btree ("division_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_downloads_list_locales_locale_parent_id_uniq" ON "payload"."_pages_v_blocks_downloads_list_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_downloads_list_locales_parent_id_idx" ON "payload"."_pages_v_blocks_downloads_list_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_cta_band_ctas_order_idx" ON "payload"."_pages_v_blocks_cta_band_ctas" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_cta_band_ctas_parent_id_idx" ON "payload"."_pages_v_blocks_cta_band_ctas" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_cta_band_ctas_cta_cta_page_idx" ON "payload"."_pages_v_blocks_cta_band_ctas" USING btree ("cta_page_id");
  CREATE INDEX "_pages_v_blocks_cta_band_ctas_cta_cta_file_idx" ON "payload"."_pages_v_blocks_cta_band_ctas" USING btree ("cta_file_id");
  CREATE INDEX "_pages_v_blocks_cta_band_ctas_cta_cta_division_idx" ON "payload"."_pages_v_blocks_cta_band_ctas" USING btree ("cta_division_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_cta_band_ctas_locales_locale_parent_id_uniqu" ON "payload"."_pages_v_blocks_cta_band_ctas_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_cta_band_ctas_locales_parent_id_idx" ON "payload"."_pages_v_blocks_cta_band_ctas_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_cta_band_order_idx" ON "payload"."_pages_v_blocks_cta_band" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_cta_band_parent_id_idx" ON "payload"."_pages_v_blocks_cta_band" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_cta_band_path_idx" ON "payload"."_pages_v_blocks_cta_band" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_cta_band_locales_locale_parent_id_unique" ON "payload"."_pages_v_blocks_cta_band_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_cta_band_locales_parent_id_idx" ON "payload"."_pages_v_blocks_cta_band_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_enquiry_band_order_idx" ON "payload"."_pages_v_blocks_enquiry_band" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_enquiry_band_parent_id_idx" ON "payload"."_pages_v_blocks_enquiry_band" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_enquiry_band_path_idx" ON "payload"."_pages_v_blocks_enquiry_band" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_enquiry_band_form_idx" ON "payload"."_pages_v_blocks_enquiry_band" USING btree ("form_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_enquiry_band_locales_locale_parent_id_unique" ON "payload"."_pages_v_blocks_enquiry_band_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_enquiry_band_locales_parent_id_idx" ON "payload"."_pages_v_blocks_enquiry_band_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_contact_block_order_idx" ON "payload"."_pages_v_blocks_contact_block" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_contact_block_parent_id_idx" ON "payload"."_pages_v_blocks_contact_block" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_contact_block_path_idx" ON "payload"."_pages_v_blocks_contact_block" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_contact_block_form_idx" ON "payload"."_pages_v_blocks_contact_block" USING btree ("form_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_contact_block_locales_locale_parent_id_uniqu" ON "payload"."_pages_v_blocks_contact_block_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_contact_block_locales_parent_id_idx" ON "payload"."_pages_v_blocks_contact_block_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_careers_band_order_idx" ON "payload"."_pages_v_blocks_careers_band" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_careers_band_parent_id_idx" ON "payload"."_pages_v_blocks_careers_band" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_careers_band_path_idx" ON "payload"."_pages_v_blocks_careers_band" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_careers_band_header_cta_header_cta_page_idx" ON "payload"."_pages_v_blocks_careers_band" USING btree ("header_cta_page_id");
  CREATE INDEX "_pages_v_blocks_careers_band_header_cta_header_cta_file_idx" ON "payload"."_pages_v_blocks_careers_band" USING btree ("header_cta_file_id");
  CREATE INDEX "_pages_v_blocks_careers_band_header_cta_header_cta_divis_idx" ON "payload"."_pages_v_blocks_careers_band" USING btree ("header_cta_division_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_careers_band_locales_locale_parent_id_unique" ON "payload"."_pages_v_blocks_careers_band_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_careers_band_locales_parent_id_idx" ON "payload"."_pages_v_blocks_careers_band_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_careers_apply_order_idx" ON "payload"."_pages_v_blocks_careers_apply" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_careers_apply_parent_id_idx" ON "payload"."_pages_v_blocks_careers_apply" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_careers_apply_path_idx" ON "payload"."_pages_v_blocks_careers_apply" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_careers_apply_locales_locale_parent_id_uniqu" ON "payload"."_pages_v_blocks_careers_apply_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_careers_apply_locales_parent_id_idx" ON "payload"."_pages_v_blocks_careers_apply_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_version_breadcrumbs_order_idx" ON "payload"."_pages_v_version_breadcrumbs" USING btree ("_order");
  CREATE INDEX "_pages_v_version_breadcrumbs_parent_id_idx" ON "payload"."_pages_v_version_breadcrumbs" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_version_breadcrumbs_locale_idx" ON "payload"."_pages_v_version_breadcrumbs" USING btree ("_locale");
  CREATE INDEX "_pages_v_version_breadcrumbs_doc_idx" ON "payload"."_pages_v_version_breadcrumbs" USING btree ("doc_id");
  CREATE INDEX "_pages_v_parent_idx" ON "payload"."_pages_v" USING btree ("parent_id");
  CREATE INDEX "_pages_v_version_version_parent_idx" ON "payload"."_pages_v" USING btree ("version_parent_id");
  CREATE INDEX "_pages_v_version_version_updated_at_idx" ON "payload"."_pages_v" USING btree ("version_updated_at");
  CREATE INDEX "_pages_v_version_version_created_at_idx" ON "payload"."_pages_v" USING btree ("version_created_at");
  CREATE INDEX "_pages_v_version_version__status_idx" ON "payload"."_pages_v" USING btree ("version__status");
  CREATE INDEX "_pages_v_created_at_idx" ON "payload"."_pages_v" USING btree ("created_at");
  CREATE INDEX "_pages_v_updated_at_idx" ON "payload"."_pages_v" USING btree ("updated_at");
  CREATE INDEX "_pages_v_snapshot_idx" ON "payload"."_pages_v" USING btree ("snapshot");
  CREATE INDEX "_pages_v_published_locale_idx" ON "payload"."_pages_v" USING btree ("published_locale");
  CREATE INDEX "_pages_v_latest_idx" ON "payload"."_pages_v" USING btree ("latest");
  CREATE INDEX "_pages_v_autosave_idx" ON "payload"."_pages_v" USING btree ("autosave");
  CREATE INDEX "_pages_v_version_meta_version_meta_image_idx" ON "payload"."_pages_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE INDEX "_pages_v_version_version_slug_idx" ON "payload"."_pages_v_locales" USING btree ("version_slug","_locale");
  CREATE UNIQUE INDEX "_pages_v_locales_locale_parent_id_unique" ON "payload"."_pages_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_locales_parent_id_idx" ON "payload"."_pages_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_rels_order_idx" ON "payload"."_pages_v_rels" USING btree ("order");
  CREATE INDEX "_pages_v_rels_parent_idx" ON "payload"."_pages_v_rels" USING btree ("parent_id");
  CREATE INDEX "_pages_v_rels_path_idx" ON "payload"."_pages_v_rels" USING btree ("path");
  CREATE INDEX "_pages_v_rels_divisions_id_idx" ON "payload"."_pages_v_rels" USING btree ("divisions_id");
  CREATE INDEX "_pages_v_rels_insights_id_idx" ON "payload"."_pages_v_rels" USING btree ("insights_id");
  CREATE INDEX "_pages_v_rels_jobs_id_idx" ON "payload"."_pages_v_rels" USING btree ("jobs_id");
  CREATE INDEX "_pages_v_rels_projects_id_idx" ON "payload"."_pages_v_rels" USING btree ("projects_id");
  CREATE INDEX "in_text_order_idx" ON "payload"."in_text" USING btree ("_order");
  CREATE INDEX "in_text_parent_id_idx" ON "payload"."in_text" USING btree ("_parent_id");
  CREATE INDEX "in_text_path_idx" ON "payload"."in_text" USING btree ("_path");
  CREATE UNIQUE INDEX "in_text_locales_locale_parent_id_unique" ON "payload"."in_text_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "in_text_locales_parent_id_idx" ON "payload"."in_text_locales" USING btree ("_parent_id");
  CREATE INDEX "in_image_order_idx" ON "payload"."in_image" USING btree ("_order");
  CREATE INDEX "in_image_parent_id_idx" ON "payload"."in_image" USING btree ("_parent_id");
  CREATE INDEX "in_image_path_idx" ON "payload"."in_image" USING btree ("_path");
  CREATE INDEX "in_image_image_idx" ON "payload"."in_image" USING btree ("image_id");
  CREATE INDEX "in_figure_order_idx" ON "payload"."in_figure" USING btree ("_order");
  CREATE INDEX "in_figure_parent_id_idx" ON "payload"."in_figure" USING btree ("_parent_id");
  CREATE INDEX "in_figure_path_idx" ON "payload"."in_figure" USING btree ("_path");
  CREATE INDEX "in_figure_image_idx" ON "payload"."in_figure" USING btree ("image_id");
  CREATE UNIQUE INDEX "in_figure_locales_locale_parent_id_unique" ON "payload"."in_figure_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "in_figure_locales_parent_id_idx" ON "payload"."in_figure_locales" USING btree ("_parent_id");
  CREATE INDEX "in_quote_order_idx" ON "payload"."in_quote" USING btree ("_order");
  CREATE INDEX "in_quote_parent_id_idx" ON "payload"."in_quote" USING btree ("_parent_id");
  CREATE INDEX "in_quote_path_idx" ON "payload"."in_quote" USING btree ("_path");
  CREATE UNIQUE INDEX "in_quote_locales_locale_parent_id_unique" ON "payload"."in_quote_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "in_quote_locales_parent_id_idx" ON "payload"."in_quote_locales" USING btree ("_parent_id");
  CREATE INDEX "in_stat_order_idx" ON "payload"."in_stat" USING btree ("_order");
  CREATE INDEX "in_stat_parent_id_idx" ON "payload"."in_stat" USING btree ("_parent_id");
  CREATE INDEX "in_stat_path_idx" ON "payload"."in_stat" USING btree ("_path");
  CREATE INDEX "in_stat_stat_idx" ON "payload"."in_stat" USING btree ("stat_id");
  CREATE UNIQUE INDEX "in_stat_locales_locale_parent_id_unique" ON "payload"."in_stat_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "in_stat_locales_parent_id_idx" ON "payload"."in_stat_locales" USING btree ("_parent_id");
  CREATE INDEX "in_cta_order_idx" ON "payload"."in_cta" USING btree ("_order");
  CREATE INDEX "in_cta_parent_id_idx" ON "payload"."in_cta" USING btree ("_parent_id");
  CREATE INDEX "in_cta_path_idx" ON "payload"."in_cta" USING btree ("_path");
  CREATE INDEX "in_cta_cta_cta_page_idx" ON "payload"."in_cta" USING btree ("cta_page_id");
  CREATE INDEX "in_cta_cta_cta_file_idx" ON "payload"."in_cta" USING btree ("cta_file_id");
  CREATE INDEX "in_cta_cta_cta_division_idx" ON "payload"."in_cta" USING btree ("cta_division_id");
  CREATE UNIQUE INDEX "in_cta_locales_locale_parent_id_unique" ON "payload"."in_cta_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "in_cta_locales_parent_id_idx" ON "payload"."in_cta_locales" USING btree ("_parent_id");
  CREATE INDEX "in_gallery_images_order_idx" ON "payload"."in_gallery_images" USING btree ("_order");
  CREATE INDEX "in_gallery_images_parent_id_idx" ON "payload"."in_gallery_images" USING btree ("_parent_id");
  CREATE INDEX "in_gallery_images_image_idx" ON "payload"."in_gallery_images" USING btree ("image_id");
  CREATE UNIQUE INDEX "in_gallery_images_locales_locale_parent_id_unique" ON "payload"."in_gallery_images_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "in_gallery_images_locales_parent_id_idx" ON "payload"."in_gallery_images_locales" USING btree ("_parent_id");
  CREATE INDEX "in_gallery_order_idx" ON "payload"."in_gallery" USING btree ("_order");
  CREATE INDEX "in_gallery_parent_id_idx" ON "payload"."in_gallery" USING btree ("_parent_id");
  CREATE INDEX "in_gallery_path_idx" ON "payload"."in_gallery" USING btree ("_path");
  CREATE INDEX "insights_cover_idx" ON "payload"."insights" USING btree ("cover_id");
  CREATE UNIQUE INDEX "insights_slug_idx" ON "payload"."insights" USING btree ("slug");
  CREATE INDEX "insights_updated_at_idx" ON "payload"."insights" USING btree ("updated_at");
  CREATE INDEX "insights_created_at_idx" ON "payload"."insights" USING btree ("created_at");
  CREATE INDEX "insights__status_idx" ON "payload"."insights" USING btree ("_status");
  CREATE INDEX "insights_meta_meta_image_idx" ON "payload"."insights_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "insights_locales_locale_parent_id_unique" ON "payload"."insights_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "insights_locales_parent_id_idx" ON "payload"."insights_locales" USING btree ("_parent_id");
  CREATE INDEX "insights_rels_order_idx" ON "payload"."insights_rels" USING btree ("order");
  CREATE INDEX "insights_rels_parent_idx" ON "payload"."insights_rels" USING btree ("parent_id");
  CREATE INDEX "insights_rels_path_idx" ON "payload"."insights_rels" USING btree ("path");
  CREATE INDEX "insights_rels_divisions_id_idx" ON "payload"."insights_rels" USING btree ("divisions_id");
  CREATE INDEX "insights_rels_insights_id_idx" ON "payload"."insights_rels" USING btree ("insights_id");
  CREATE INDEX "insights_rels_jobs_id_idx" ON "payload"."insights_rels" USING btree ("jobs_id");
  CREATE INDEX "insights_rels_projects_id_idx" ON "payload"."insights_rels" USING btree ("projects_id");
  CREATE INDEX "insights_rels_people_id_idx" ON "payload"."insights_rels" USING btree ("people_id");
  CREATE INDEX "insights_rels_sectors_id_idx" ON "payload"."insights_rels" USING btree ("sectors_id");
  CREATE INDEX "_in_text_v_order_idx" ON "payload"."_in_text_v" USING btree ("_order");
  CREATE INDEX "_in_text_v_parent_id_idx" ON "payload"."_in_text_v" USING btree ("_parent_id");
  CREATE INDEX "_in_text_v_path_idx" ON "payload"."_in_text_v" USING btree ("_path");
  CREATE UNIQUE INDEX "_in_text_v_locales_locale_parent_id_unique" ON "payload"."_in_text_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_in_text_v_locales_parent_id_idx" ON "payload"."_in_text_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_in_image_v_order_idx" ON "payload"."_in_image_v" USING btree ("_order");
  CREATE INDEX "_in_image_v_parent_id_idx" ON "payload"."_in_image_v" USING btree ("_parent_id");
  CREATE INDEX "_in_image_v_path_idx" ON "payload"."_in_image_v" USING btree ("_path");
  CREATE INDEX "_in_image_v_image_idx" ON "payload"."_in_image_v" USING btree ("image_id");
  CREATE INDEX "_in_figure_v_order_idx" ON "payload"."_in_figure_v" USING btree ("_order");
  CREATE INDEX "_in_figure_v_parent_id_idx" ON "payload"."_in_figure_v" USING btree ("_parent_id");
  CREATE INDEX "_in_figure_v_path_idx" ON "payload"."_in_figure_v" USING btree ("_path");
  CREATE INDEX "_in_figure_v_image_idx" ON "payload"."_in_figure_v" USING btree ("image_id");
  CREATE UNIQUE INDEX "_in_figure_v_locales_locale_parent_id_unique" ON "payload"."_in_figure_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_in_figure_v_locales_parent_id_idx" ON "payload"."_in_figure_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_in_quote_v_order_idx" ON "payload"."_in_quote_v" USING btree ("_order");
  CREATE INDEX "_in_quote_v_parent_id_idx" ON "payload"."_in_quote_v" USING btree ("_parent_id");
  CREATE INDEX "_in_quote_v_path_idx" ON "payload"."_in_quote_v" USING btree ("_path");
  CREATE UNIQUE INDEX "_in_quote_v_locales_locale_parent_id_unique" ON "payload"."_in_quote_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_in_quote_v_locales_parent_id_idx" ON "payload"."_in_quote_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_in_stat_v_order_idx" ON "payload"."_in_stat_v" USING btree ("_order");
  CREATE INDEX "_in_stat_v_parent_id_idx" ON "payload"."_in_stat_v" USING btree ("_parent_id");
  CREATE INDEX "_in_stat_v_path_idx" ON "payload"."_in_stat_v" USING btree ("_path");
  CREATE INDEX "_in_stat_v_stat_idx" ON "payload"."_in_stat_v" USING btree ("stat_id");
  CREATE UNIQUE INDEX "_in_stat_v_locales_locale_parent_id_unique" ON "payload"."_in_stat_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_in_stat_v_locales_parent_id_idx" ON "payload"."_in_stat_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_in_cta_v_order_idx" ON "payload"."_in_cta_v" USING btree ("_order");
  CREATE INDEX "_in_cta_v_parent_id_idx" ON "payload"."_in_cta_v" USING btree ("_parent_id");
  CREATE INDEX "_in_cta_v_path_idx" ON "payload"."_in_cta_v" USING btree ("_path");
  CREATE INDEX "_in_cta_v_cta_cta_page_idx" ON "payload"."_in_cta_v" USING btree ("cta_page_id");
  CREATE INDEX "_in_cta_v_cta_cta_file_idx" ON "payload"."_in_cta_v" USING btree ("cta_file_id");
  CREATE INDEX "_in_cta_v_cta_cta_division_idx" ON "payload"."_in_cta_v" USING btree ("cta_division_id");
  CREATE UNIQUE INDEX "_in_cta_v_locales_locale_parent_id_unique" ON "payload"."_in_cta_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_in_cta_v_locales_parent_id_idx" ON "payload"."_in_cta_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_in_gallery_v_images_order_idx" ON "payload"."_in_gallery_v_images" USING btree ("_order");
  CREATE INDEX "_in_gallery_v_images_parent_id_idx" ON "payload"."_in_gallery_v_images" USING btree ("_parent_id");
  CREATE INDEX "_in_gallery_v_images_image_idx" ON "payload"."_in_gallery_v_images" USING btree ("image_id");
  CREATE UNIQUE INDEX "_in_gallery_v_images_locales_locale_parent_id_unique" ON "payload"."_in_gallery_v_images_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_in_gallery_v_images_locales_parent_id_idx" ON "payload"."_in_gallery_v_images_locales" USING btree ("_parent_id");
  CREATE INDEX "_in_gallery_v_order_idx" ON "payload"."_in_gallery_v" USING btree ("_order");
  CREATE INDEX "_in_gallery_v_parent_id_idx" ON "payload"."_in_gallery_v" USING btree ("_parent_id");
  CREATE INDEX "_in_gallery_v_path_idx" ON "payload"."_in_gallery_v" USING btree ("_path");
  CREATE INDEX "_insights_v_parent_idx" ON "payload"."_insights_v" USING btree ("parent_id");
  CREATE INDEX "_insights_v_version_version_cover_idx" ON "payload"."_insights_v" USING btree ("version_cover_id");
  CREATE INDEX "_insights_v_version_version_slug_idx" ON "payload"."_insights_v" USING btree ("version_slug");
  CREATE INDEX "_insights_v_version_version_updated_at_idx" ON "payload"."_insights_v" USING btree ("version_updated_at");
  CREATE INDEX "_insights_v_version_version_created_at_idx" ON "payload"."_insights_v" USING btree ("version_created_at");
  CREATE INDEX "_insights_v_version_version__status_idx" ON "payload"."_insights_v" USING btree ("version__status");
  CREATE INDEX "_insights_v_created_at_idx" ON "payload"."_insights_v" USING btree ("created_at");
  CREATE INDEX "_insights_v_updated_at_idx" ON "payload"."_insights_v" USING btree ("updated_at");
  CREATE INDEX "_insights_v_snapshot_idx" ON "payload"."_insights_v" USING btree ("snapshot");
  CREATE INDEX "_insights_v_published_locale_idx" ON "payload"."_insights_v" USING btree ("published_locale");
  CREATE INDEX "_insights_v_latest_idx" ON "payload"."_insights_v" USING btree ("latest");
  CREATE INDEX "_insights_v_version_meta_version_meta_image_idx" ON "payload"."_insights_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_insights_v_locales_locale_parent_id_unique" ON "payload"."_insights_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_insights_v_locales_parent_id_idx" ON "payload"."_insights_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_insights_v_rels_order_idx" ON "payload"."_insights_v_rels" USING btree ("order");
  CREATE INDEX "_insights_v_rels_parent_idx" ON "payload"."_insights_v_rels" USING btree ("parent_id");
  CREATE INDEX "_insights_v_rels_path_idx" ON "payload"."_insights_v_rels" USING btree ("path");
  CREATE INDEX "_insights_v_rels_divisions_id_idx" ON "payload"."_insights_v_rels" USING btree ("divisions_id");
  CREATE INDEX "_insights_v_rels_insights_id_idx" ON "payload"."_insights_v_rels" USING btree ("insights_id");
  CREATE INDEX "_insights_v_rels_jobs_id_idx" ON "payload"."_insights_v_rels" USING btree ("jobs_id");
  CREATE INDEX "_insights_v_rels_projects_id_idx" ON "payload"."_insights_v_rels" USING btree ("projects_id");
  CREATE INDEX "_insights_v_rels_people_id_idx" ON "payload"."_insights_v_rels" USING btree ("people_id");
  CREATE INDEX "_insights_v_rels_sectors_id_idx" ON "payload"."_insights_v_rels" USING btree ("sectors_id");
  CREATE INDEX "projects_client_idx" ON "payload"."projects" USING btree ("client_id");
  CREATE INDEX "projects_sector_idx" ON "payload"."projects" USING btree ("sector_id");
  CREATE INDEX "projects_photo_idx" ON "payload"."projects" USING btree ("photo_id");
  CREATE INDEX "projects_case_study_idx" ON "payload"."projects" USING btree ("case_study_id");
  CREATE UNIQUE INDEX "projects_slug_idx" ON "payload"."projects" USING btree ("slug");
  CREATE INDEX "projects_updated_at_idx" ON "payload"."projects" USING btree ("updated_at");
  CREATE INDEX "projects_created_at_idx" ON "payload"."projects" USING btree ("created_at");
  CREATE INDEX "projects__status_idx" ON "payload"."projects" USING btree ("_status");
  CREATE INDEX "projects_meta_meta_image_idx" ON "payload"."projects_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "projects_locales_locale_parent_id_unique" ON "payload"."projects_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "projects_locales_parent_id_idx" ON "payload"."projects_locales" USING btree ("_parent_id");
  CREATE INDEX "projects_rels_order_idx" ON "payload"."projects_rels" USING btree ("order");
  CREATE INDEX "projects_rels_parent_idx" ON "payload"."projects_rels" USING btree ("parent_id");
  CREATE INDEX "projects_rels_path_idx" ON "payload"."projects_rels" USING btree ("path");
  CREATE INDEX "projects_rels_divisions_id_idx" ON "payload"."projects_rels" USING btree ("divisions_id");
  CREATE INDEX "_projects_v_parent_idx" ON "payload"."_projects_v" USING btree ("parent_id");
  CREATE INDEX "_projects_v_version_version_client_idx" ON "payload"."_projects_v" USING btree ("version_client_id");
  CREATE INDEX "_projects_v_version_version_sector_idx" ON "payload"."_projects_v" USING btree ("version_sector_id");
  CREATE INDEX "_projects_v_version_version_photo_idx" ON "payload"."_projects_v" USING btree ("version_photo_id");
  CREATE INDEX "_projects_v_version_version_case_study_idx" ON "payload"."_projects_v" USING btree ("version_case_study_id");
  CREATE INDEX "_projects_v_version_version_slug_idx" ON "payload"."_projects_v" USING btree ("version_slug");
  CREATE INDEX "_projects_v_version_version_updated_at_idx" ON "payload"."_projects_v" USING btree ("version_updated_at");
  CREATE INDEX "_projects_v_version_version_created_at_idx" ON "payload"."_projects_v" USING btree ("version_created_at");
  CREATE INDEX "_projects_v_version_version__status_idx" ON "payload"."_projects_v" USING btree ("version__status");
  CREATE INDEX "_projects_v_created_at_idx" ON "payload"."_projects_v" USING btree ("created_at");
  CREATE INDEX "_projects_v_updated_at_idx" ON "payload"."_projects_v" USING btree ("updated_at");
  CREATE INDEX "_projects_v_snapshot_idx" ON "payload"."_projects_v" USING btree ("snapshot");
  CREATE INDEX "_projects_v_published_locale_idx" ON "payload"."_projects_v" USING btree ("published_locale");
  CREATE INDEX "_projects_v_latest_idx" ON "payload"."_projects_v" USING btree ("latest");
  CREATE INDEX "_projects_v_version_meta_version_meta_image_idx" ON "payload"."_projects_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_projects_v_locales_locale_parent_id_unique" ON "payload"."_projects_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_projects_v_locales_parent_id_idx" ON "payload"."_projects_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_rels_order_idx" ON "payload"."_projects_v_rels" USING btree ("order");
  CREATE INDEX "_projects_v_rels_parent_idx" ON "payload"."_projects_v_rels" USING btree ("parent_id");
  CREATE INDEX "_projects_v_rels_path_idx" ON "payload"."_projects_v_rels" USING btree ("path");
  CREATE INDEX "_projects_v_rels_divisions_id_idx" ON "payload"."_projects_v_rels" USING btree ("divisions_id");
  CREATE INDEX "downloads_file_idx" ON "payload"."downloads" USING btree ("file_id");
  CREATE INDEX "downloads_gate_form_idx" ON "payload"."downloads" USING btree ("gate_form_id");
  CREATE INDEX "downloads_division_idx" ON "payload"."downloads" USING btree ("division_id");
  CREATE INDEX "downloads_updated_at_idx" ON "payload"."downloads" USING btree ("updated_at");
  CREATE INDEX "downloads_created_at_idx" ON "payload"."downloads" USING btree ("created_at");
  CREATE INDEX "downloads__status_idx" ON "payload"."downloads" USING btree ("_status");
  CREATE UNIQUE INDEX "downloads_locales_locale_parent_id_unique" ON "payload"."downloads_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "downloads_locales_parent_id_idx" ON "payload"."downloads_locales" USING btree ("_parent_id");
  CREATE INDEX "_downloads_v_parent_idx" ON "payload"."_downloads_v" USING btree ("parent_id");
  CREATE INDEX "_downloads_v_version_version_file_idx" ON "payload"."_downloads_v" USING btree ("version_file_id");
  CREATE INDEX "_downloads_v_version_version_gate_form_idx" ON "payload"."_downloads_v" USING btree ("version_gate_form_id");
  CREATE INDEX "_downloads_v_version_version_division_idx" ON "payload"."_downloads_v" USING btree ("version_division_id");
  CREATE INDEX "_downloads_v_version_version_updated_at_idx" ON "payload"."_downloads_v" USING btree ("version_updated_at");
  CREATE INDEX "_downloads_v_version_version_created_at_idx" ON "payload"."_downloads_v" USING btree ("version_created_at");
  CREATE INDEX "_downloads_v_version_version__status_idx" ON "payload"."_downloads_v" USING btree ("version__status");
  CREATE INDEX "_downloads_v_created_at_idx" ON "payload"."_downloads_v" USING btree ("created_at");
  CREATE INDEX "_downloads_v_updated_at_idx" ON "payload"."_downloads_v" USING btree ("updated_at");
  CREATE INDEX "_downloads_v_snapshot_idx" ON "payload"."_downloads_v" USING btree ("snapshot");
  CREATE INDEX "_downloads_v_published_locale_idx" ON "payload"."_downloads_v" USING btree ("published_locale");
  CREATE INDEX "_downloads_v_latest_idx" ON "payload"."_downloads_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_downloads_v_locales_locale_parent_id_unique" ON "payload"."_downloads_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_downloads_v_locales_parent_id_idx" ON "payload"."_downloads_v_locales" USING btree ("_parent_id");
  CREATE INDEX "divisions_more_lines_order_idx" ON "payload"."divisions_more_lines" USING btree ("_order");
  CREATE INDEX "divisions_more_lines_parent_id_idx" ON "payload"."divisions_more_lines" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "divisions_more_lines_locales_locale_parent_id_unique" ON "payload"."divisions_more_lines_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "divisions_more_lines_locales_parent_id_idx" ON "payload"."divisions_more_lines_locales" USING btree ("_parent_id");
  CREATE INDEX "divisions_enquiry_emails_order_idx" ON "payload"."divisions_enquiry_emails" USING btree ("_order");
  CREATE INDEX "divisions_enquiry_emails_parent_id_idx" ON "payload"."divisions_enquiry_emails" USING btree ("_parent_id");
  CREATE INDEX "divisions_card_image_idx" ON "payload"."divisions" USING btree ("card_image_id");
  CREATE INDEX "divisions_card_image_mobile_idx" ON "payload"."divisions" USING btree ("card_image_mobile_id");
  CREATE INDEX "divisions_row_image_idx" ON "payload"."divisions" USING btree ("row_image_id");
  CREATE INDEX "divisions_row_image_mobile_idx" ON "payload"."divisions" USING btree ("row_image_mobile_id");
  CREATE INDEX "divisions_page_idx" ON "payload"."divisions" USING btree ("page_id");
  CREATE UNIQUE INDEX "divisions_slug_idx" ON "payload"."divisions" USING btree ("slug");
  CREATE INDEX "divisions_updated_at_idx" ON "payload"."divisions" USING btree ("updated_at");
  CREATE INDEX "divisions_created_at_idx" ON "payload"."divisions" USING btree ("created_at");
  CREATE INDEX "divisions__status_idx" ON "payload"."divisions" USING btree ("_status");
  CREATE UNIQUE INDEX "divisions_locales_locale_parent_id_unique" ON "payload"."divisions_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "divisions_locales_parent_id_idx" ON "payload"."divisions_locales" USING btree ("_parent_id");
  CREATE INDEX "_divisions_v_version_more_lines_order_idx" ON "payload"."_divisions_v_version_more_lines" USING btree ("_order");
  CREATE INDEX "_divisions_v_version_more_lines_parent_id_idx" ON "payload"."_divisions_v_version_more_lines" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_divisions_v_version_more_lines_locales_locale_parent_id_uni" ON "payload"."_divisions_v_version_more_lines_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_divisions_v_version_more_lines_locales_parent_id_idx" ON "payload"."_divisions_v_version_more_lines_locales" USING btree ("_parent_id");
  CREATE INDEX "_divisions_v_version_enquiry_emails_order_idx" ON "payload"."_divisions_v_version_enquiry_emails" USING btree ("_order");
  CREATE INDEX "_divisions_v_version_enquiry_emails_parent_id_idx" ON "payload"."_divisions_v_version_enquiry_emails" USING btree ("_parent_id");
  CREATE INDEX "_divisions_v_parent_idx" ON "payload"."_divisions_v" USING btree ("parent_id");
  CREATE INDEX "_divisions_v_version_version_card_image_idx" ON "payload"."_divisions_v" USING btree ("version_card_image_id");
  CREATE INDEX "_divisions_v_version_version_card_image_mobile_idx" ON "payload"."_divisions_v" USING btree ("version_card_image_mobile_id");
  CREATE INDEX "_divisions_v_version_version_row_image_idx" ON "payload"."_divisions_v" USING btree ("version_row_image_id");
  CREATE INDEX "_divisions_v_version_version_row_image_mobile_idx" ON "payload"."_divisions_v" USING btree ("version_row_image_mobile_id");
  CREATE INDEX "_divisions_v_version_version_page_idx" ON "payload"."_divisions_v" USING btree ("version_page_id");
  CREATE INDEX "_divisions_v_version_version_slug_idx" ON "payload"."_divisions_v" USING btree ("version_slug");
  CREATE INDEX "_divisions_v_version_version_updated_at_idx" ON "payload"."_divisions_v" USING btree ("version_updated_at");
  CREATE INDEX "_divisions_v_version_version_created_at_idx" ON "payload"."_divisions_v" USING btree ("version_created_at");
  CREATE INDEX "_divisions_v_version_version__status_idx" ON "payload"."_divisions_v" USING btree ("version__status");
  CREATE INDEX "_divisions_v_created_at_idx" ON "payload"."_divisions_v" USING btree ("created_at");
  CREATE INDEX "_divisions_v_updated_at_idx" ON "payload"."_divisions_v" USING btree ("updated_at");
  CREATE INDEX "_divisions_v_snapshot_idx" ON "payload"."_divisions_v" USING btree ("snapshot");
  CREATE INDEX "_divisions_v_published_locale_idx" ON "payload"."_divisions_v" USING btree ("published_locale");
  CREATE INDEX "_divisions_v_latest_idx" ON "payload"."_divisions_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_divisions_v_locales_locale_parent_id_unique" ON "payload"."_divisions_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_divisions_v_locales_parent_id_idx" ON "payload"."_divisions_v_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "stats_key_idx" ON "payload"."stats" USING btree ("key");
  CREATE INDEX "stats_updated_at_idx" ON "payload"."stats" USING btree ("updated_at");
  CREATE INDEX "stats_created_at_idx" ON "payload"."stats" USING btree ("created_at");
  CREATE INDEX "stats__status_idx" ON "payload"."stats" USING btree ("_status");
  CREATE UNIQUE INDEX "stats_locales_locale_parent_id_unique" ON "payload"."stats_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "stats_locales_parent_id_idx" ON "payload"."stats_locales" USING btree ("_parent_id");
  CREATE INDEX "_stats_v_parent_idx" ON "payload"."_stats_v" USING btree ("parent_id");
  CREATE INDEX "_stats_v_version_version_key_idx" ON "payload"."_stats_v" USING btree ("version_key");
  CREATE INDEX "_stats_v_version_version_updated_at_idx" ON "payload"."_stats_v" USING btree ("version_updated_at");
  CREATE INDEX "_stats_v_version_version_created_at_idx" ON "payload"."_stats_v" USING btree ("version_created_at");
  CREATE INDEX "_stats_v_version_version__status_idx" ON "payload"."_stats_v" USING btree ("version__status");
  CREATE INDEX "_stats_v_created_at_idx" ON "payload"."_stats_v" USING btree ("created_at");
  CREATE INDEX "_stats_v_updated_at_idx" ON "payload"."_stats_v" USING btree ("updated_at");
  CREATE INDEX "_stats_v_snapshot_idx" ON "payload"."_stats_v" USING btree ("snapshot");
  CREATE INDEX "_stats_v_published_locale_idx" ON "payload"."_stats_v" USING btree ("published_locale");
  CREATE INDEX "_stats_v_latest_idx" ON "payload"."_stats_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_stats_v_locales_locale_parent_id_unique" ON "payload"."_stats_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_stats_v_locales_parent_id_idx" ON "payload"."_stats_v_locales" USING btree ("_parent_id");
  CREATE INDEX "people_division_idx" ON "payload"."people" USING btree ("division_id");
  CREATE INDEX "people_portrait_idx" ON "payload"."people" USING btree ("portrait_id");
  CREATE INDEX "people_updated_at_idx" ON "payload"."people" USING btree ("updated_at");
  CREATE INDEX "people_created_at_idx" ON "payload"."people" USING btree ("created_at");
  CREATE INDEX "people__status_idx" ON "payload"."people" USING btree ("_status");
  CREATE UNIQUE INDEX "people_locales_locale_parent_id_unique" ON "payload"."people_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "people_locales_parent_id_idx" ON "payload"."people_locales" USING btree ("_parent_id");
  CREATE INDEX "_people_v_parent_idx" ON "payload"."_people_v" USING btree ("parent_id");
  CREATE INDEX "_people_v_version_version_division_idx" ON "payload"."_people_v" USING btree ("version_division_id");
  CREATE INDEX "_people_v_version_version_portrait_idx" ON "payload"."_people_v" USING btree ("version_portrait_id");
  CREATE INDEX "_people_v_version_version_updated_at_idx" ON "payload"."_people_v" USING btree ("version_updated_at");
  CREATE INDEX "_people_v_version_version_created_at_idx" ON "payload"."_people_v" USING btree ("version_created_at");
  CREATE INDEX "_people_v_version_version__status_idx" ON "payload"."_people_v" USING btree ("version__status");
  CREATE INDEX "_people_v_created_at_idx" ON "payload"."_people_v" USING btree ("created_at");
  CREATE INDEX "_people_v_updated_at_idx" ON "payload"."_people_v" USING btree ("updated_at");
  CREATE INDEX "_people_v_snapshot_idx" ON "payload"."_people_v" USING btree ("snapshot");
  CREATE INDEX "_people_v_published_locale_idx" ON "payload"."_people_v" USING btree ("published_locale");
  CREATE INDEX "_people_v_latest_idx" ON "payload"."_people_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_people_v_locales_locale_parent_id_unique" ON "payload"."_people_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_people_v_locales_parent_id_idx" ON "payload"."_people_v_locales" USING btree ("_parent_id");
  CREATE INDEX "milestones_updated_at_idx" ON "payload"."milestones" USING btree ("updated_at");
  CREATE INDEX "milestones_created_at_idx" ON "payload"."milestones" USING btree ("created_at");
  CREATE INDEX "milestones__status_idx" ON "payload"."milestones" USING btree ("_status");
  CREATE UNIQUE INDEX "milestones_locales_locale_parent_id_unique" ON "payload"."milestones_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "milestones_locales_parent_id_idx" ON "payload"."milestones_locales" USING btree ("_parent_id");
  CREATE INDEX "_milestones_v_parent_idx" ON "payload"."_milestones_v" USING btree ("parent_id");
  CREATE INDEX "_milestones_v_version_version_updated_at_idx" ON "payload"."_milestones_v" USING btree ("version_updated_at");
  CREATE INDEX "_milestones_v_version_version_created_at_idx" ON "payload"."_milestones_v" USING btree ("version_created_at");
  CREATE INDEX "_milestones_v_version_version__status_idx" ON "payload"."_milestones_v" USING btree ("version__status");
  CREATE INDEX "_milestones_v_created_at_idx" ON "payload"."_milestones_v" USING btree ("created_at");
  CREATE INDEX "_milestones_v_updated_at_idx" ON "payload"."_milestones_v" USING btree ("updated_at");
  CREATE INDEX "_milestones_v_snapshot_idx" ON "payload"."_milestones_v" USING btree ("snapshot");
  CREATE INDEX "_milestones_v_published_locale_idx" ON "payload"."_milestones_v" USING btree ("published_locale");
  CREATE INDEX "_milestones_v_latest_idx" ON "payload"."_milestones_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_milestones_v_locales_locale_parent_id_unique" ON "payload"."_milestones_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_milestones_v_locales_parent_id_idx" ON "payload"."_milestones_v_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "sectors_slug_idx" ON "payload"."sectors" USING btree ("slug");
  CREATE INDEX "sectors_updated_at_idx" ON "payload"."sectors" USING btree ("updated_at");
  CREATE INDEX "sectors_created_at_idx" ON "payload"."sectors" USING btree ("created_at");
  CREATE INDEX "sectors__status_idx" ON "payload"."sectors" USING btree ("_status");
  CREATE UNIQUE INDEX "sectors_locales_locale_parent_id_unique" ON "payload"."sectors_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "sectors_locales_parent_id_idx" ON "payload"."sectors_locales" USING btree ("_parent_id");
  CREATE INDEX "_sectors_v_parent_idx" ON "payload"."_sectors_v" USING btree ("parent_id");
  CREATE INDEX "_sectors_v_version_version_slug_idx" ON "payload"."_sectors_v" USING btree ("version_slug");
  CREATE INDEX "_sectors_v_version_version_updated_at_idx" ON "payload"."_sectors_v" USING btree ("version_updated_at");
  CREATE INDEX "_sectors_v_version_version_created_at_idx" ON "payload"."_sectors_v" USING btree ("version_created_at");
  CREATE INDEX "_sectors_v_version_version__status_idx" ON "payload"."_sectors_v" USING btree ("version__status");
  CREATE INDEX "_sectors_v_created_at_idx" ON "payload"."_sectors_v" USING btree ("created_at");
  CREATE INDEX "_sectors_v_updated_at_idx" ON "payload"."_sectors_v" USING btree ("updated_at");
  CREATE INDEX "_sectors_v_snapshot_idx" ON "payload"."_sectors_v" USING btree ("snapshot");
  CREATE INDEX "_sectors_v_published_locale_idx" ON "payload"."_sectors_v" USING btree ("published_locale");
  CREATE INDEX "_sectors_v_latest_idx" ON "payload"."_sectors_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_sectors_v_locales_locale_parent_id_unique" ON "payload"."_sectors_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_sectors_v_locales_parent_id_idx" ON "payload"."_sectors_v_locales" USING btree ("_parent_id");
  CREATE INDEX "clients_logo_idx" ON "payload"."clients" USING btree ("logo_id");
  CREATE INDEX "clients_sector_idx" ON "payload"."clients" USING btree ("sector_id");
  CREATE INDEX "clients_updated_at_idx" ON "payload"."clients" USING btree ("updated_at");
  CREATE INDEX "clients_created_at_idx" ON "payload"."clients" USING btree ("created_at");
  CREATE INDEX "clients__status_idx" ON "payload"."clients" USING btree ("_status");
  CREATE UNIQUE INDEX "clients_locales_locale_parent_id_unique" ON "payload"."clients_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "clients_locales_parent_id_idx" ON "payload"."clients_locales" USING btree ("_parent_id");
  CREATE INDEX "_clients_v_parent_idx" ON "payload"."_clients_v" USING btree ("parent_id");
  CREATE INDEX "_clients_v_version_version_logo_idx" ON "payload"."_clients_v" USING btree ("version_logo_id");
  CREATE INDEX "_clients_v_version_version_sector_idx" ON "payload"."_clients_v" USING btree ("version_sector_id");
  CREATE INDEX "_clients_v_version_version_updated_at_idx" ON "payload"."_clients_v" USING btree ("version_updated_at");
  CREATE INDEX "_clients_v_version_version_created_at_idx" ON "payload"."_clients_v" USING btree ("version_created_at");
  CREATE INDEX "_clients_v_version_version__status_idx" ON "payload"."_clients_v" USING btree ("version__status");
  CREATE INDEX "_clients_v_created_at_idx" ON "payload"."_clients_v" USING btree ("created_at");
  CREATE INDEX "_clients_v_updated_at_idx" ON "payload"."_clients_v" USING btree ("updated_at");
  CREATE INDEX "_clients_v_snapshot_idx" ON "payload"."_clients_v" USING btree ("snapshot");
  CREATE INDEX "_clients_v_published_locale_idx" ON "payload"."_clients_v" USING btree ("published_locale");
  CREATE INDEX "_clients_v_latest_idx" ON "payload"."_clients_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_clients_v_locales_locale_parent_id_unique" ON "payload"."_clients_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_clients_v_locales_parent_id_idx" ON "payload"."_clients_v_locales" USING btree ("_parent_id");
  CREATE INDEX "jobs_division_idx" ON "payload"."jobs" USING btree ("division_id");
  CREATE UNIQUE INDEX "jobs_slug_idx" ON "payload"."jobs" USING btree ("slug");
  CREATE INDEX "jobs_updated_at_idx" ON "payload"."jobs" USING btree ("updated_at");
  CREATE INDEX "jobs_created_at_idx" ON "payload"."jobs" USING btree ("created_at");
  CREATE INDEX "jobs_meta_meta_image_idx" ON "payload"."jobs_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "jobs_locales_locale_parent_id_unique" ON "payload"."jobs_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "jobs_locales_parent_id_idx" ON "payload"."jobs_locales" USING btree ("_parent_id");
  CREATE INDEX "applications_notes_order_idx" ON "payload"."applications_notes" USING btree ("_order");
  CREATE INDEX "applications_notes_parent_id_idx" ON "payload"."applications_notes" USING btree ("_parent_id");
  CREATE INDEX "applications_notes_author_idx" ON "payload"."applications_notes" USING btree ("author_id");
  CREATE INDEX "applications_job_idx" ON "payload"."applications" USING btree ("job_id");
  CREATE INDEX "applications_cv_idx" ON "payload"."applications" USING btree ("cv_id");
  CREATE INDEX "applications_assignee_idx" ON "payload"."applications" USING btree ("assignee_id");
  CREATE INDEX "applications_updated_at_idx" ON "payload"."applications" USING btree ("updated_at");
  CREATE INDEX "applications_created_at_idx" ON "payload"."applications" USING btree ("created_at");
  CREATE INDEX "leads_notes_order_idx" ON "payload"."leads_notes" USING btree ("_order");
  CREATE INDEX "leads_notes_parent_id_idx" ON "payload"."leads_notes" USING btree ("_parent_id");
  CREATE INDEX "leads_notes_author_idx" ON "payload"."leads_notes" USING btree ("author_id");
  CREATE INDEX "leads_source_form_idx" ON "payload"."leads" USING btree ("source_form_id");
  CREATE INDEX "leads_download_idx" ON "payload"."leads" USING btree ("download_id");
  CREATE INDEX "leads_status_idx" ON "payload"."leads" USING btree ("status");
  CREATE INDEX "leads_assignee_idx" ON "payload"."leads" USING btree ("assignee_id");
  CREATE INDEX "leads_division_idx" ON "payload"."leads" USING btree ("division_id");
  CREATE INDEX "leads_source_idx" ON "payload"."leads" USING btree ("source");
  CREATE INDEX "leads_updated_at_idx" ON "payload"."leads" USING btree ("updated_at");
  CREATE INDEX "leads_created_at_idx" ON "payload"."leads" USING btree ("created_at");
  CREATE INDEX "media_folder_idx" ON "payload"."media" USING btree ("folder_id");
  CREATE INDEX "media_updated_at_idx" ON "payload"."media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "payload"."media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "payload"."media" USING btree ("filename");
  CREATE INDEX "media_sizes_thumbnail_sizes_thumbnail_filename_idx" ON "payload"."media" USING btree ("sizes_thumbnail_filename");
  CREATE INDEX "media_sizes_w390_sizes_w390_filename_idx" ON "payload"."media" USING btree ("sizes_w390_filename");
  CREATE INDEX "media_sizes_w768_sizes_w768_filename_idx" ON "payload"."media" USING btree ("sizes_w768_filename");
  CREATE INDEX "media_sizes_w1440_sizes_w1440_filename_idx" ON "payload"."media" USING btree ("sizes_w1440_filename");
  CREATE INDEX "media_sizes_w2016_sizes_w2016_filename_idx" ON "payload"."media" USING btree ("sizes_w2016_filename");
  CREATE INDEX "media_sizes_og_sizes_og_filename_idx" ON "payload"."media" USING btree ("sizes_og_filename");
  CREATE UNIQUE INDEX "media_locales_locale_parent_id_unique" ON "payload"."media_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "media_locales_parent_id_idx" ON "payload"."media_locales" USING btree ("_parent_id");
  CREATE INDEX "private_files_owner_idx" ON "payload"."private_files" USING btree ("owner_id");
  CREATE INDEX "private_files_updated_at_idx" ON "payload"."private_files" USING btree ("updated_at");
  CREATE INDEX "private_files_created_at_idx" ON "payload"."private_files" USING btree ("created_at");
  CREATE UNIQUE INDEX "private_files_filename_idx" ON "payload"."private_files" USING btree ("filename");
  CREATE INDEX "download_files_updated_at_idx" ON "payload"."download_files" USING btree ("updated_at");
  CREATE INDEX "download_files_created_at_idx" ON "payload"."download_files" USING btree ("created_at");
  CREATE UNIQUE INDEX "download_files_filename_idx" ON "payload"."download_files" USING btree ("filename");
  CREATE INDEX "users_roles_order_idx" ON "payload"."users_roles" USING btree ("order");
  CREATE INDEX "users_roles_parent_idx" ON "payload"."users_roles" USING btree ("parent_id");
  CREATE INDEX "users_sessions_order_idx" ON "payload"."users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "payload"."users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_sub_idx" ON "payload"."users" USING btree ("sub");
  CREATE INDEX "users_updated_at_idx" ON "payload"."users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "payload"."users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "payload"."users" USING btree ("email");
  CREATE INDEX "users_rels_order_idx" ON "payload"."users_rels" USING btree ("order");
  CREATE INDEX "users_rels_parent_idx" ON "payload"."users_rels" USING btree ("parent_id");
  CREATE INDEX "users_rels_path_idx" ON "payload"."users_rels" USING btree ("path");
  CREATE INDEX "users_rels_divisions_id_idx" ON "payload"."users_rels" USING btree ("divisions_id");
  CREATE INDEX "audit_logs_entity_idx" ON "payload"."audit_logs" USING btree ("entity");
  CREATE INDEX "audit_logs_doc_id_idx" ON "payload"."audit_logs" USING btree ("doc_id");
  CREATE INDEX "audit_logs_user_idx" ON "payload"."audit_logs" USING btree ("user_id");
  CREATE INDEX "audit_logs_updated_at_idx" ON "payload"."audit_logs" USING btree ("updated_at");
  CREATE INDEX "audit_logs_created_at_idx" ON "payload"."audit_logs" USING btree ("created_at");
  CREATE INDEX "webhooks_events_order_idx" ON "payload"."webhooks_events" USING btree ("order");
  CREATE INDEX "webhooks_events_parent_idx" ON "payload"."webhooks_events" USING btree ("parent_id");
  CREATE INDEX "webhooks_updated_at_idx" ON "payload"."webhooks" USING btree ("updated_at");
  CREATE INDEX "webhooks_created_at_idx" ON "payload"."webhooks" USING btree ("created_at");
  CREATE INDEX "review_notes_page_idx" ON "payload"."review_notes" USING btree ("page_id");
  CREATE INDEX "review_notes_section_idx" ON "payload"."review_notes" USING btree ("section");
  CREATE INDEX "review_notes_author_idx" ON "payload"."review_notes" USING btree ("author_id");
  CREATE INDEX "review_notes_resolved_idx" ON "payload"."review_notes" USING btree ("resolved");
  CREATE INDEX "review_notes_resolved_by_idx" ON "payload"."review_notes" USING btree ("resolved_by_id");
  CREATE INDEX "review_notes_updated_at_idx" ON "payload"."review_notes" USING btree ("updated_at");
  CREATE INDEX "review_notes_created_at_idx" ON "payload"."review_notes" USING btree ("created_at");
  CREATE UNIQUE INDEX "redirects_from_idx" ON "payload"."redirects" USING btree ("from");
  CREATE INDEX "redirects_updated_at_idx" ON "payload"."redirects" USING btree ("updated_at");
  CREATE INDEX "redirects_created_at_idx" ON "payload"."redirects" USING btree ("created_at");
  CREATE INDEX "redirects_rels_order_idx" ON "payload"."redirects_rels" USING btree ("order");
  CREATE INDEX "redirects_rels_parent_idx" ON "payload"."redirects_rels" USING btree ("parent_id");
  CREATE INDEX "redirects_rels_path_idx" ON "payload"."redirects_rels" USING btree ("path");
  CREATE INDEX "redirects_rels_pages_id_idx" ON "payload"."redirects_rels" USING btree ("pages_id");
  CREATE INDEX "forms_blocks_checkbox_order_idx" ON "payload"."forms_blocks_checkbox" USING btree ("_order");
  CREATE INDEX "forms_blocks_checkbox_parent_id_idx" ON "payload"."forms_blocks_checkbox" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_checkbox_path_idx" ON "payload"."forms_blocks_checkbox" USING btree ("_path");
  CREATE UNIQUE INDEX "forms_blocks_checkbox_locales_locale_parent_id_unique" ON "payload"."forms_blocks_checkbox_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_blocks_checkbox_locales_parent_id_idx" ON "payload"."forms_blocks_checkbox_locales" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_country_order_idx" ON "payload"."forms_blocks_country" USING btree ("_order");
  CREATE INDEX "forms_blocks_country_parent_id_idx" ON "payload"."forms_blocks_country" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_country_path_idx" ON "payload"."forms_blocks_country" USING btree ("_path");
  CREATE UNIQUE INDEX "forms_blocks_country_locales_locale_parent_id_unique" ON "payload"."forms_blocks_country_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_blocks_country_locales_parent_id_idx" ON "payload"."forms_blocks_country_locales" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_email_order_idx" ON "payload"."forms_blocks_email" USING btree ("_order");
  CREATE INDEX "forms_blocks_email_parent_id_idx" ON "payload"."forms_blocks_email" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_email_path_idx" ON "payload"."forms_blocks_email" USING btree ("_path");
  CREATE UNIQUE INDEX "forms_blocks_email_locales_locale_parent_id_unique" ON "payload"."forms_blocks_email_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_blocks_email_locales_parent_id_idx" ON "payload"."forms_blocks_email_locales" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_message_order_idx" ON "payload"."forms_blocks_message" USING btree ("_order");
  CREATE INDEX "forms_blocks_message_parent_id_idx" ON "payload"."forms_blocks_message" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_message_path_idx" ON "payload"."forms_blocks_message" USING btree ("_path");
  CREATE UNIQUE INDEX "forms_blocks_message_locales_locale_parent_id_unique" ON "payload"."forms_blocks_message_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_blocks_message_locales_parent_id_idx" ON "payload"."forms_blocks_message_locales" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_number_order_idx" ON "payload"."forms_blocks_number" USING btree ("_order");
  CREATE INDEX "forms_blocks_number_parent_id_idx" ON "payload"."forms_blocks_number" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_number_path_idx" ON "payload"."forms_blocks_number" USING btree ("_path");
  CREATE UNIQUE INDEX "forms_blocks_number_locales_locale_parent_id_unique" ON "payload"."forms_blocks_number_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_blocks_number_locales_parent_id_idx" ON "payload"."forms_blocks_number_locales" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_select_options_order_idx" ON "payload"."forms_blocks_select_options" USING btree ("_order");
  CREATE INDEX "forms_blocks_select_options_parent_id_idx" ON "payload"."forms_blocks_select_options" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "forms_blocks_select_options_locales_locale_parent_id_unique" ON "payload"."forms_blocks_select_options_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_blocks_select_options_locales_parent_id_idx" ON "payload"."forms_blocks_select_options_locales" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_select_order_idx" ON "payload"."forms_blocks_select" USING btree ("_order");
  CREATE INDEX "forms_blocks_select_parent_id_idx" ON "payload"."forms_blocks_select" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_select_path_idx" ON "payload"."forms_blocks_select" USING btree ("_path");
  CREATE UNIQUE INDEX "forms_blocks_select_locales_locale_parent_id_unique" ON "payload"."forms_blocks_select_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_blocks_select_locales_parent_id_idx" ON "payload"."forms_blocks_select_locales" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_state_order_idx" ON "payload"."forms_blocks_state" USING btree ("_order");
  CREATE INDEX "forms_blocks_state_parent_id_idx" ON "payload"."forms_blocks_state" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_state_path_idx" ON "payload"."forms_blocks_state" USING btree ("_path");
  CREATE UNIQUE INDEX "forms_blocks_state_locales_locale_parent_id_unique" ON "payload"."forms_blocks_state_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_blocks_state_locales_parent_id_idx" ON "payload"."forms_blocks_state_locales" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_text_order_idx" ON "payload"."forms_blocks_text" USING btree ("_order");
  CREATE INDEX "forms_blocks_text_parent_id_idx" ON "payload"."forms_blocks_text" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_text_path_idx" ON "payload"."forms_blocks_text" USING btree ("_path");
  CREATE UNIQUE INDEX "forms_blocks_text_locales_locale_parent_id_unique" ON "payload"."forms_blocks_text_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_blocks_text_locales_parent_id_idx" ON "payload"."forms_blocks_text_locales" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_textarea_order_idx" ON "payload"."forms_blocks_textarea" USING btree ("_order");
  CREATE INDEX "forms_blocks_textarea_parent_id_idx" ON "payload"."forms_blocks_textarea" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_textarea_path_idx" ON "payload"."forms_blocks_textarea" USING btree ("_path");
  CREATE UNIQUE INDEX "forms_blocks_textarea_locales_locale_parent_id_unique" ON "payload"."forms_blocks_textarea_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_blocks_textarea_locales_parent_id_idx" ON "payload"."forms_blocks_textarea_locales" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_consent_order_idx" ON "payload"."forms_blocks_consent" USING btree ("_order");
  CREATE INDEX "forms_blocks_consent_parent_id_idx" ON "payload"."forms_blocks_consent" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_consent_path_idx" ON "payload"."forms_blocks_consent" USING btree ("_path");
  CREATE INDEX "forms_blocks_consent_page_idx" ON "payload"."forms_blocks_consent" USING btree ("page_id");
  CREATE UNIQUE INDEX "forms_blocks_consent_locales_locale_parent_id_unique" ON "payload"."forms_blocks_consent_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_blocks_consent_locales_parent_id_idx" ON "payload"."forms_blocks_consent_locales" USING btree ("_parent_id");
  CREATE INDEX "forms_routing_rules_order_idx" ON "payload"."forms_routing_rules" USING btree ("_order");
  CREATE INDEX "forms_routing_rules_parent_id_idx" ON "payload"."forms_routing_rules" USING btree ("_parent_id");
  CREATE INDEX "forms_updated_at_idx" ON "payload"."forms" USING btree ("updated_at");
  CREATE INDEX "forms_created_at_idx" ON "payload"."forms" USING btree ("created_at");
  CREATE UNIQUE INDEX "forms_locales_locale_parent_id_unique" ON "payload"."forms_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_locales_parent_id_idx" ON "payload"."forms_locales" USING btree ("_parent_id");
  CREATE INDEX "forms_texts_order_parent" ON "payload"."forms_texts" USING btree ("order","parent_id");
  CREATE INDEX "form_submissions_submission_data_order_idx" ON "payload"."form_submissions_submission_data" USING btree ("_order");
  CREATE INDEX "form_submissions_submission_data_parent_id_idx" ON "payload"."form_submissions_submission_data" USING btree ("_parent_id");
  CREATE INDEX "form_submissions_form_idx" ON "payload"."form_submissions" USING btree ("form_id");
  CREATE INDEX "form_submissions_updated_at_idx" ON "payload"."form_submissions" USING btree ("updated_at");
  CREATE INDEX "form_submissions_created_at_idx" ON "payload"."form_submissions" USING btree ("created_at");
  CREATE INDEX "search_kind_idx" ON "payload"."search" USING btree ("kind");
  CREATE INDEX "search_updated_at_idx" ON "payload"."search" USING btree ("updated_at");
  CREATE INDEX "search_created_at_idx" ON "payload"."search" USING btree ("created_at");
  CREATE UNIQUE INDEX "search_locales_locale_parent_id_unique" ON "payload"."search_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "search_locales_parent_id_idx" ON "payload"."search_locales" USING btree ("_parent_id");
  CREATE INDEX "search_rels_order_idx" ON "payload"."search_rels" USING btree ("order");
  CREATE INDEX "search_rels_parent_idx" ON "payload"."search_rels" USING btree ("parent_id");
  CREATE INDEX "search_rels_path_idx" ON "payload"."search_rels" USING btree ("path");
  CREATE INDEX "search_rels_pages_id_idx" ON "payload"."search_rels" USING btree ("pages_id");
  CREATE INDEX "search_rels_insights_id_idx" ON "payload"."search_rels" USING btree ("insights_id");
  CREATE INDEX "search_rels_jobs_id_idx" ON "payload"."search_rels" USING btree ("jobs_id");
  CREATE INDEX "search_rels_projects_id_idx" ON "payload"."search_rels" USING btree ("projects_id");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload"."payload_kv" USING btree ("key");
  CREATE INDEX "payload_jobs_log_order_idx" ON "payload"."payload_jobs_log" USING btree ("_order");
  CREATE INDEX "payload_jobs_log_parent_id_idx" ON "payload"."payload_jobs_log" USING btree ("_parent_id");
  CREATE INDEX "payload_jobs_completed_at_idx" ON "payload"."payload_jobs" USING btree ("completed_at");
  CREATE INDEX "payload_jobs_total_tried_idx" ON "payload"."payload_jobs" USING btree ("total_tried");
  CREATE INDEX "payload_jobs_has_error_idx" ON "payload"."payload_jobs" USING btree ("has_error");
  CREATE INDEX "payload_jobs_task_slug_idx" ON "payload"."payload_jobs" USING btree ("task_slug");
  CREATE INDEX "payload_jobs_queue_idx" ON "payload"."payload_jobs" USING btree ("queue");
  CREATE INDEX "payload_jobs_wait_until_idx" ON "payload"."payload_jobs" USING btree ("wait_until");
  CREATE INDEX "payload_jobs_processing_idx" ON "payload"."payload_jobs" USING btree ("processing");
  CREATE INDEX "payload_jobs_updated_at_idx" ON "payload"."payload_jobs" USING btree ("updated_at");
  CREATE INDEX "payload_jobs_created_at_idx" ON "payload"."payload_jobs" USING btree ("created_at");
  CREATE INDEX "payload_folders_folder_type_order_idx" ON "payload"."payload_folders_folder_type" USING btree ("order");
  CREATE INDEX "payload_folders_folder_type_parent_idx" ON "payload"."payload_folders_folder_type" USING btree ("parent_id");
  CREATE INDEX "payload_folders_name_idx" ON "payload"."payload_folders" USING btree ("name");
  CREATE INDEX "payload_folders_folder_idx" ON "payload"."payload_folders" USING btree ("folder_id");
  CREATE INDEX "payload_folders_updated_at_idx" ON "payload"."payload_folders" USING btree ("updated_at");
  CREATE INDEX "payload_folders_created_at_idx" ON "payload"."payload_folders" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload"."payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload"."payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload"."payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload"."payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload"."payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload"."payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_pages_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("pages_id");
  CREATE INDEX "payload_locked_documents_rels_insights_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("insights_id");
  CREATE INDEX "payload_locked_documents_rels_projects_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("projects_id");
  CREATE INDEX "payload_locked_documents_rels_downloads_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("downloads_id");
  CREATE INDEX "payload_locked_documents_rels_divisions_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("divisions_id");
  CREATE INDEX "payload_locked_documents_rels_stats_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("stats_id");
  CREATE INDEX "payload_locked_documents_rels_people_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("people_id");
  CREATE INDEX "payload_locked_documents_rels_milestones_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("milestones_id");
  CREATE INDEX "payload_locked_documents_rels_sectors_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("sectors_id");
  CREATE INDEX "payload_locked_documents_rels_clients_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("clients_id");
  CREATE INDEX "payload_locked_documents_rels_jobs_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("jobs_id");
  CREATE INDEX "payload_locked_documents_rels_applications_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("applications_id");
  CREATE INDEX "payload_locked_documents_rels_leads_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("leads_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_private_files_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("private_files_id");
  CREATE INDEX "payload_locked_documents_rels_download_files_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("download_files_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_audit_logs_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("audit_logs_id");
  CREATE INDEX "payload_locked_documents_rels_webhooks_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("webhooks_id");
  CREATE INDEX "payload_locked_documents_rels_redirects_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("redirects_id");
  CREATE INDEX "payload_locked_documents_rels_forms_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("forms_id");
  CREATE INDEX "payload_locked_documents_rels_form_submissions_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("form_submissions_id");
  CREATE INDEX "payload_locked_documents_rels_search_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("search_id");
  CREATE INDEX "payload_locked_documents_rels_payload_folders_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("payload_folders_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload"."payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload"."payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload"."payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload"."payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload"."payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload"."payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload"."payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload"."payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload"."payload_migrations" USING btree ("created_at");
  CREATE INDEX "header_items_children_order_idx" ON "payload"."header_items_children" USING btree ("_order");
  CREATE INDEX "header_items_children_parent_id_idx" ON "payload"."header_items_children" USING btree ("_parent_id");
  CREATE INDEX "header_items_children_link_link_page_idx" ON "payload"."header_items_children" USING btree ("link_page_id");
  CREATE INDEX "header_items_children_link_link_file_idx" ON "payload"."header_items_children" USING btree ("link_file_id");
  CREATE INDEX "header_items_children_link_link_division_idx" ON "payload"."header_items_children" USING btree ("link_division_id");
  CREATE UNIQUE INDEX "header_items_children_locales_locale_parent_id_unique" ON "payload"."header_items_children_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "header_items_children_locales_parent_id_idx" ON "payload"."header_items_children_locales" USING btree ("_parent_id");
  CREATE INDEX "header_items_order_idx" ON "payload"."header_items" USING btree ("_order");
  CREATE INDEX "header_items_parent_id_idx" ON "payload"."header_items" USING btree ("_parent_id");
  CREATE INDEX "header_items_link_link_page_idx" ON "payload"."header_items" USING btree ("link_page_id");
  CREATE INDEX "header_items_link_link_file_idx" ON "payload"."header_items" USING btree ("link_file_id");
  CREATE INDEX "header_items_link_link_division_idx" ON "payload"."header_items" USING btree ("link_division_id");
  CREATE UNIQUE INDEX "header_items_locales_locale_parent_id_unique" ON "payload"."header_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "header_items_locales_parent_id_idx" ON "payload"."header_items_locales" USING btree ("_parent_id");
  CREATE INDEX "header_cta_cta_page_idx" ON "payload"."header" USING btree ("cta_page_id");
  CREATE INDEX "header_cta_cta_file_idx" ON "payload"."header" USING btree ("cta_file_id");
  CREATE INDEX "header_cta_cta_division_idx" ON "payload"."header" USING btree ("cta_division_id");
  CREATE INDEX "header__status_idx" ON "payload"."header" USING btree ("_status");
  CREATE UNIQUE INDEX "header_locales_locale_parent_id_unique" ON "payload"."header_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "header_locales_parent_id_idx" ON "payload"."header_locales" USING btree ("_parent_id");
  CREATE INDEX "header_rels_order_idx" ON "payload"."header_rels" USING btree ("order");
  CREATE INDEX "header_rels_parent_idx" ON "payload"."header_rels" USING btree ("parent_id");
  CREATE INDEX "header_rels_path_idx" ON "payload"."header_rels" USING btree ("path");
  CREATE INDEX "header_rels_divisions_id_idx" ON "payload"."header_rels" USING btree ("divisions_id");
  CREATE INDEX "header_rels_insights_id_idx" ON "payload"."header_rels" USING btree ("insights_id");
  CREATE INDEX "header_rels_jobs_id_idx" ON "payload"."header_rels" USING btree ("jobs_id");
  CREATE INDEX "header_rels_projects_id_idx" ON "payload"."header_rels" USING btree ("projects_id");
  CREATE INDEX "_header_v_version_items_children_order_idx" ON "payload"."_header_v_version_items_children" USING btree ("_order");
  CREATE INDEX "_header_v_version_items_children_parent_id_idx" ON "payload"."_header_v_version_items_children" USING btree ("_parent_id");
  CREATE INDEX "_header_v_version_items_children_link_link_page_idx" ON "payload"."_header_v_version_items_children" USING btree ("link_page_id");
  CREATE INDEX "_header_v_version_items_children_link_link_file_idx" ON "payload"."_header_v_version_items_children" USING btree ("link_file_id");
  CREATE INDEX "_header_v_version_items_children_link_link_division_idx" ON "payload"."_header_v_version_items_children" USING btree ("link_division_id");
  CREATE UNIQUE INDEX "_header_v_version_items_children_locales_locale_parent_id_un" ON "payload"."_header_v_version_items_children_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_header_v_version_items_children_locales_parent_id_idx" ON "payload"."_header_v_version_items_children_locales" USING btree ("_parent_id");
  CREATE INDEX "_header_v_version_items_order_idx" ON "payload"."_header_v_version_items" USING btree ("_order");
  CREATE INDEX "_header_v_version_items_parent_id_idx" ON "payload"."_header_v_version_items" USING btree ("_parent_id");
  CREATE INDEX "_header_v_version_items_link_link_page_idx" ON "payload"."_header_v_version_items" USING btree ("link_page_id");
  CREATE INDEX "_header_v_version_items_link_link_file_idx" ON "payload"."_header_v_version_items" USING btree ("link_file_id");
  CREATE INDEX "_header_v_version_items_link_link_division_idx" ON "payload"."_header_v_version_items" USING btree ("link_division_id");
  CREATE UNIQUE INDEX "_header_v_version_items_locales_locale_parent_id_unique" ON "payload"."_header_v_version_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_header_v_version_items_locales_parent_id_idx" ON "payload"."_header_v_version_items_locales" USING btree ("_parent_id");
  CREATE INDEX "_header_v_version_cta_version_cta_page_idx" ON "payload"."_header_v" USING btree ("version_cta_page_id");
  CREATE INDEX "_header_v_version_cta_version_cta_file_idx" ON "payload"."_header_v" USING btree ("version_cta_file_id");
  CREATE INDEX "_header_v_version_cta_version_cta_division_idx" ON "payload"."_header_v" USING btree ("version_cta_division_id");
  CREATE INDEX "_header_v_version_version__status_idx" ON "payload"."_header_v" USING btree ("version__status");
  CREATE INDEX "_header_v_created_at_idx" ON "payload"."_header_v" USING btree ("created_at");
  CREATE INDEX "_header_v_updated_at_idx" ON "payload"."_header_v" USING btree ("updated_at");
  CREATE INDEX "_header_v_snapshot_idx" ON "payload"."_header_v" USING btree ("snapshot");
  CREATE INDEX "_header_v_published_locale_idx" ON "payload"."_header_v" USING btree ("published_locale");
  CREATE INDEX "_header_v_latest_idx" ON "payload"."_header_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_header_v_locales_locale_parent_id_unique" ON "payload"."_header_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_header_v_locales_parent_id_idx" ON "payload"."_header_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_header_v_rels_order_idx" ON "payload"."_header_v_rels" USING btree ("order");
  CREATE INDEX "_header_v_rels_parent_idx" ON "payload"."_header_v_rels" USING btree ("parent_id");
  CREATE INDEX "_header_v_rels_path_idx" ON "payload"."_header_v_rels" USING btree ("path");
  CREATE INDEX "_header_v_rels_divisions_id_idx" ON "payload"."_header_v_rels" USING btree ("divisions_id");
  CREATE INDEX "_header_v_rels_insights_id_idx" ON "payload"."_header_v_rels" USING btree ("insights_id");
  CREATE INDEX "_header_v_rels_jobs_id_idx" ON "payload"."_header_v_rels" USING btree ("jobs_id");
  CREATE INDEX "_header_v_rels_projects_id_idx" ON "payload"."_header_v_rels" USING btree ("projects_id");
  CREATE INDEX "footer_columns_links_order_idx" ON "payload"."footer_columns_links" USING btree ("_order");
  CREATE INDEX "footer_columns_links_parent_id_idx" ON "payload"."footer_columns_links" USING btree ("_parent_id");
  CREATE INDEX "footer_columns_links_link_link_page_idx" ON "payload"."footer_columns_links" USING btree ("link_page_id");
  CREATE INDEX "footer_columns_links_link_link_file_idx" ON "payload"."footer_columns_links" USING btree ("link_file_id");
  CREATE INDEX "footer_columns_links_link_link_division_idx" ON "payload"."footer_columns_links" USING btree ("link_division_id");
  CREATE UNIQUE INDEX "footer_columns_links_locales_locale_parent_id_unique" ON "payload"."footer_columns_links_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "footer_columns_links_locales_parent_id_idx" ON "payload"."footer_columns_links_locales" USING btree ("_parent_id");
  CREATE INDEX "footer_columns_order_idx" ON "payload"."footer_columns" USING btree ("_order");
  CREATE INDEX "footer_columns_parent_id_idx" ON "payload"."footer_columns" USING btree ("_parent_id");
  CREATE INDEX "footer_social_links_order_idx" ON "payload"."footer_social_links" USING btree ("_order");
  CREATE INDEX "footer_social_links_parent_id_idx" ON "payload"."footer_social_links" USING btree ("_parent_id");
  CREATE INDEX "footer_legal_order_idx" ON "payload"."footer_legal" USING btree ("_order");
  CREATE INDEX "footer_legal_parent_id_idx" ON "payload"."footer_legal" USING btree ("_parent_id");
  CREATE INDEX "footer_legal_link_link_page_idx" ON "payload"."footer_legal" USING btree ("link_page_id");
  CREATE INDEX "footer_legal_link_link_file_idx" ON "payload"."footer_legal" USING btree ("link_file_id");
  CREATE INDEX "footer_legal_link_link_division_idx" ON "payload"."footer_legal" USING btree ("link_division_id");
  CREATE UNIQUE INDEX "footer_legal_locales_locale_parent_id_unique" ON "payload"."footer_legal_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "footer_legal_locales_parent_id_idx" ON "payload"."footer_legal_locales" USING btree ("_parent_id");
  CREATE INDEX "footer__status_idx" ON "payload"."footer" USING btree ("_status");
  CREATE UNIQUE INDEX "footer_locales_locale_parent_id_unique" ON "payload"."footer_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "footer_locales_parent_id_idx" ON "payload"."footer_locales" USING btree ("_parent_id");
  CREATE INDEX "footer_rels_order_idx" ON "payload"."footer_rels" USING btree ("order");
  CREATE INDEX "footer_rels_parent_idx" ON "payload"."footer_rels" USING btree ("parent_id");
  CREATE INDEX "footer_rels_path_idx" ON "payload"."footer_rels" USING btree ("path");
  CREATE INDEX "footer_rels_divisions_id_idx" ON "payload"."footer_rels" USING btree ("divisions_id");
  CREATE INDEX "footer_rels_insights_id_idx" ON "payload"."footer_rels" USING btree ("insights_id");
  CREATE INDEX "footer_rels_jobs_id_idx" ON "payload"."footer_rels" USING btree ("jobs_id");
  CREATE INDEX "footer_rels_projects_id_idx" ON "payload"."footer_rels" USING btree ("projects_id");
  CREATE INDEX "_footer_v_version_columns_links_order_idx" ON "payload"."_footer_v_version_columns_links" USING btree ("_order");
  CREATE INDEX "_footer_v_version_columns_links_parent_id_idx" ON "payload"."_footer_v_version_columns_links" USING btree ("_parent_id");
  CREATE INDEX "_footer_v_version_columns_links_link_link_page_idx" ON "payload"."_footer_v_version_columns_links" USING btree ("link_page_id");
  CREATE INDEX "_footer_v_version_columns_links_link_link_file_idx" ON "payload"."_footer_v_version_columns_links" USING btree ("link_file_id");
  CREATE INDEX "_footer_v_version_columns_links_link_link_division_idx" ON "payload"."_footer_v_version_columns_links" USING btree ("link_division_id");
  CREATE UNIQUE INDEX "_footer_v_version_columns_links_locales_locale_parent_id_uni" ON "payload"."_footer_v_version_columns_links_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_footer_v_version_columns_links_locales_parent_id_idx" ON "payload"."_footer_v_version_columns_links_locales" USING btree ("_parent_id");
  CREATE INDEX "_footer_v_version_columns_order_idx" ON "payload"."_footer_v_version_columns" USING btree ("_order");
  CREATE INDEX "_footer_v_version_columns_parent_id_idx" ON "payload"."_footer_v_version_columns" USING btree ("_parent_id");
  CREATE INDEX "_footer_v_version_social_links_order_idx" ON "payload"."_footer_v_version_social_links" USING btree ("_order");
  CREATE INDEX "_footer_v_version_social_links_parent_id_idx" ON "payload"."_footer_v_version_social_links" USING btree ("_parent_id");
  CREATE INDEX "_footer_v_version_legal_order_idx" ON "payload"."_footer_v_version_legal" USING btree ("_order");
  CREATE INDEX "_footer_v_version_legal_parent_id_idx" ON "payload"."_footer_v_version_legal" USING btree ("_parent_id");
  CREATE INDEX "_footer_v_version_legal_link_link_page_idx" ON "payload"."_footer_v_version_legal" USING btree ("link_page_id");
  CREATE INDEX "_footer_v_version_legal_link_link_file_idx" ON "payload"."_footer_v_version_legal" USING btree ("link_file_id");
  CREATE INDEX "_footer_v_version_legal_link_link_division_idx" ON "payload"."_footer_v_version_legal" USING btree ("link_division_id");
  CREATE UNIQUE INDEX "_footer_v_version_legal_locales_locale_parent_id_unique" ON "payload"."_footer_v_version_legal_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_footer_v_version_legal_locales_parent_id_idx" ON "payload"."_footer_v_version_legal_locales" USING btree ("_parent_id");
  CREATE INDEX "_footer_v_version_version__status_idx" ON "payload"."_footer_v" USING btree ("version__status");
  CREATE INDEX "_footer_v_created_at_idx" ON "payload"."_footer_v" USING btree ("created_at");
  CREATE INDEX "_footer_v_updated_at_idx" ON "payload"."_footer_v" USING btree ("updated_at");
  CREATE INDEX "_footer_v_snapshot_idx" ON "payload"."_footer_v" USING btree ("snapshot");
  CREATE INDEX "_footer_v_published_locale_idx" ON "payload"."_footer_v" USING btree ("published_locale");
  CREATE INDEX "_footer_v_latest_idx" ON "payload"."_footer_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_footer_v_locales_locale_parent_id_unique" ON "payload"."_footer_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_footer_v_locales_parent_id_idx" ON "payload"."_footer_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_footer_v_rels_order_idx" ON "payload"."_footer_v_rels" USING btree ("order");
  CREATE INDEX "_footer_v_rels_parent_idx" ON "payload"."_footer_v_rels" USING btree ("parent_id");
  CREATE INDEX "_footer_v_rels_path_idx" ON "payload"."_footer_v_rels" USING btree ("path");
  CREATE INDEX "_footer_v_rels_divisions_id_idx" ON "payload"."_footer_v_rels" USING btree ("divisions_id");
  CREATE INDEX "_footer_v_rels_insights_id_idx" ON "payload"."_footer_v_rels" USING btree ("insights_id");
  CREATE INDEX "_footer_v_rels_jobs_id_idx" ON "payload"."_footer_v_rels" USING btree ("jobs_id");
  CREATE INDEX "_footer_v_rels_projects_id_idx" ON "payload"."_footer_v_rels" USING btree ("projects_id");
  CREATE INDEX "site_settings_contact_emails_order_idx" ON "payload"."site_settings_contact_emails" USING btree ("_order");
  CREATE INDEX "site_settings_contact_emails_parent_id_idx" ON "payload"."site_settings_contact_emails" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "site_settings_contact_emails_locales_locale_parent_id_unique" ON "payload"."site_settings_contact_emails_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "site_settings_contact_emails_locales_parent_id_idx" ON "payload"."site_settings_contact_emails_locales" USING btree ("_parent_id");
  CREATE INDEX "site_settings_contact_phones_order_idx" ON "payload"."site_settings_contact_phones" USING btree ("_order");
  CREATE INDEX "site_settings_contact_phones_parent_id_idx" ON "payload"."site_settings_contact_phones" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "site_settings_contact_phones_locales_locale_parent_id_unique" ON "payload"."site_settings_contact_phones_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "site_settings_contact_phones_locales_parent_id_idx" ON "payload"."site_settings_contact_phones_locales" USING btree ("_parent_id");
  CREATE INDEX "site_settings_motion_disabled_order_idx" ON "payload"."site_settings_motion_disabled" USING btree ("order");
  CREATE INDEX "site_settings_motion_disabled_parent_idx" ON "payload"."site_settings_motion_disabled" USING btree ("parent_id");
  CREATE INDEX "site_settings_seo_seo_og_image_idx" ON "payload"."site_settings" USING btree ("seo_og_image_id");
  CREATE INDEX "site_settings_privacy_page_idx" ON "payload"."site_settings" USING btree ("privacy_page_id");
  CREATE UNIQUE INDEX "site_settings_locales_locale_parent_id_unique" ON "payload"."site_settings_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "site_settings_locales_parent_id_idx" ON "payload"."site_settings_locales" USING btree ("_parent_id");
  CREATE INDEX "ui_strings__status_idx" ON "payload"."ui_strings" USING btree ("_status");
  CREATE UNIQUE INDEX "ui_strings_locales_locale_parent_id_unique" ON "payload"."ui_strings_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "ui_strings_locales_parent_id_idx" ON "payload"."ui_strings_locales" USING btree ("_parent_id");
  CREATE INDEX "_ui_strings_v_version_version__status_idx" ON "payload"."_ui_strings_v" USING btree ("version__status");
  CREATE INDEX "_ui_strings_v_created_at_idx" ON "payload"."_ui_strings_v" USING btree ("created_at");
  CREATE INDEX "_ui_strings_v_updated_at_idx" ON "payload"."_ui_strings_v" USING btree ("updated_at");
  CREATE INDEX "_ui_strings_v_snapshot_idx" ON "payload"."_ui_strings_v" USING btree ("snapshot");
  CREATE INDEX "_ui_strings_v_published_locale_idx" ON "payload"."_ui_strings_v" USING btree ("published_locale");
  CREATE INDEX "_ui_strings_v_latest_idx" ON "payload"."_ui_strings_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_ui_strings_v_locales_locale_parent_id_unique" ON "payload"."_ui_strings_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_ui_strings_v_locales_parent_id_idx" ON "payload"."_ui_strings_v_locales" USING btree ("_parent_id");
  CREATE INDEX "module_strings__status_idx" ON "payload"."module_strings" USING btree ("_status");
  CREATE UNIQUE INDEX "module_strings_locales_locale_parent_id_unique" ON "payload"."module_strings_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "module_strings_locales_parent_id_idx" ON "payload"."module_strings_locales" USING btree ("_parent_id");
  CREATE INDEX "_module_strings_v_version_version__status_idx" ON "payload"."_module_strings_v" USING btree ("version__status");
  CREATE INDEX "_module_strings_v_created_at_idx" ON "payload"."_module_strings_v" USING btree ("created_at");
  CREATE INDEX "_module_strings_v_updated_at_idx" ON "payload"."_module_strings_v" USING btree ("updated_at");
  CREATE INDEX "_module_strings_v_snapshot_idx" ON "payload"."_module_strings_v" USING btree ("snapshot");
  CREATE INDEX "_module_strings_v_published_locale_idx" ON "payload"."_module_strings_v" USING btree ("published_locale");
  CREATE INDEX "_module_strings_v_latest_idx" ON "payload"."_module_strings_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_module_strings_v_locales_locale_parent_id_unique" ON "payload"."_module_strings_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_module_strings_v_locales_parent_id_idx" ON "payload"."_module_strings_v_locales" USING btree ("_parent_id");
  CREATE INDEX "announcement_bar_link_link_page_idx" ON "payload"."announcement_bar" USING btree ("link_page_id");
  CREATE INDEX "announcement_bar_link_link_file_idx" ON "payload"."announcement_bar" USING btree ("link_file_id");
  CREATE INDEX "announcement_bar_link_link_division_idx" ON "payload"."announcement_bar" USING btree ("link_division_id");
  CREATE INDEX "announcement_bar__status_idx" ON "payload"."announcement_bar" USING btree ("_status");
  CREATE UNIQUE INDEX "announcement_bar_locales_locale_parent_id_unique" ON "payload"."announcement_bar_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "announcement_bar_locales_parent_id_idx" ON "payload"."announcement_bar_locales" USING btree ("_parent_id");
  CREATE INDEX "announcement_bar_rels_order_idx" ON "payload"."announcement_bar_rels" USING btree ("order");
  CREATE INDEX "announcement_bar_rels_parent_idx" ON "payload"."announcement_bar_rels" USING btree ("parent_id");
  CREATE INDEX "announcement_bar_rels_path_idx" ON "payload"."announcement_bar_rels" USING btree ("path");
  CREATE INDEX "announcement_bar_rels_divisions_id_idx" ON "payload"."announcement_bar_rels" USING btree ("divisions_id");
  CREATE INDEX "announcement_bar_rels_insights_id_idx" ON "payload"."announcement_bar_rels" USING btree ("insights_id");
  CREATE INDEX "announcement_bar_rels_jobs_id_idx" ON "payload"."announcement_bar_rels" USING btree ("jobs_id");
  CREATE INDEX "announcement_bar_rels_projects_id_idx" ON "payload"."announcement_bar_rels" USING btree ("projects_id");
  CREATE INDEX "_announcement_bar_v_version_link_version_link_page_idx" ON "payload"."_announcement_bar_v" USING btree ("version_link_page_id");
  CREATE INDEX "_announcement_bar_v_version_link_version_link_file_idx" ON "payload"."_announcement_bar_v" USING btree ("version_link_file_id");
  CREATE INDEX "_announcement_bar_v_version_link_version_link_division_idx" ON "payload"."_announcement_bar_v" USING btree ("version_link_division_id");
  CREATE INDEX "_announcement_bar_v_version_version__status_idx" ON "payload"."_announcement_bar_v" USING btree ("version__status");
  CREATE INDEX "_announcement_bar_v_created_at_idx" ON "payload"."_announcement_bar_v" USING btree ("created_at");
  CREATE INDEX "_announcement_bar_v_updated_at_idx" ON "payload"."_announcement_bar_v" USING btree ("updated_at");
  CREATE INDEX "_announcement_bar_v_snapshot_idx" ON "payload"."_announcement_bar_v" USING btree ("snapshot");
  CREATE INDEX "_announcement_bar_v_published_locale_idx" ON "payload"."_announcement_bar_v" USING btree ("published_locale");
  CREATE INDEX "_announcement_bar_v_latest_idx" ON "payload"."_announcement_bar_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_announcement_bar_v_locales_locale_parent_id_unique" ON "payload"."_announcement_bar_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_announcement_bar_v_locales_parent_id_idx" ON "payload"."_announcement_bar_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_announcement_bar_v_rels_order_idx" ON "payload"."_announcement_bar_v_rels" USING btree ("order");
  CREATE INDEX "_announcement_bar_v_rels_parent_idx" ON "payload"."_announcement_bar_v_rels" USING btree ("parent_id");
  CREATE INDEX "_announcement_bar_v_rels_path_idx" ON "payload"."_announcement_bar_v_rels" USING btree ("path");
  CREATE INDEX "_announcement_bar_v_rels_divisions_id_idx" ON "payload"."_announcement_bar_v_rels" USING btree ("divisions_id");
  CREATE INDEX "_announcement_bar_v_rels_insights_id_idx" ON "payload"."_announcement_bar_v_rels" USING btree ("insights_id");
  CREATE INDEX "_announcement_bar_v_rels_jobs_id_idx" ON "payload"."_announcement_bar_v_rels" USING btree ("jobs_id");
  CREATE INDEX "_announcement_bar_v_rels_projects_id_idx" ON "payload"."_announcement_bar_v_rels" USING btree ("projects_id");
  CREATE INDEX "cookie_consent_categories_order_idx" ON "payload"."cookie_consent_categories" USING btree ("_order");
  CREATE INDEX "cookie_consent_categories_parent_id_idx" ON "payload"."cookie_consent_categories" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "cookie_consent_categories_locales_locale_parent_id_unique" ON "payload"."cookie_consent_categories_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "cookie_consent_categories_locales_parent_id_idx" ON "payload"."cookie_consent_categories_locales" USING btree ("_parent_id");
  CREATE INDEX "cookie_consent_policy_policy_page_idx" ON "payload"."cookie_consent" USING btree ("policy_page_id");
  CREATE INDEX "cookie_consent_policy_policy_file_idx" ON "payload"."cookie_consent" USING btree ("policy_file_id");
  CREATE INDEX "cookie_consent_policy_policy_division_idx" ON "payload"."cookie_consent" USING btree ("policy_division_id");
  CREATE INDEX "cookie_consent__status_idx" ON "payload"."cookie_consent" USING btree ("_status");
  CREATE UNIQUE INDEX "cookie_consent_locales_locale_parent_id_unique" ON "payload"."cookie_consent_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "cookie_consent_locales_parent_id_idx" ON "payload"."cookie_consent_locales" USING btree ("_parent_id");
  CREATE INDEX "cookie_consent_rels_order_idx" ON "payload"."cookie_consent_rels" USING btree ("order");
  CREATE INDEX "cookie_consent_rels_parent_idx" ON "payload"."cookie_consent_rels" USING btree ("parent_id");
  CREATE INDEX "cookie_consent_rels_path_idx" ON "payload"."cookie_consent_rels" USING btree ("path");
  CREATE INDEX "cookie_consent_rels_divisions_id_idx" ON "payload"."cookie_consent_rels" USING btree ("divisions_id");
  CREATE INDEX "cookie_consent_rels_insights_id_idx" ON "payload"."cookie_consent_rels" USING btree ("insights_id");
  CREATE INDEX "cookie_consent_rels_jobs_id_idx" ON "payload"."cookie_consent_rels" USING btree ("jobs_id");
  CREATE INDEX "cookie_consent_rels_projects_id_idx" ON "payload"."cookie_consent_rels" USING btree ("projects_id");
  CREATE INDEX "_cookie_consent_v_version_categories_order_idx" ON "payload"."_cookie_consent_v_version_categories" USING btree ("_order");
  CREATE INDEX "_cookie_consent_v_version_categories_parent_id_idx" ON "payload"."_cookie_consent_v_version_categories" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_cookie_consent_v_version_categories_locales_locale_parent_i" ON "payload"."_cookie_consent_v_version_categories_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_cookie_consent_v_version_categories_locales_parent_id_idx" ON "payload"."_cookie_consent_v_version_categories_locales" USING btree ("_parent_id");
  CREATE INDEX "_cookie_consent_v_version_policy_version_policy_page_idx" ON "payload"."_cookie_consent_v" USING btree ("version_policy_page_id");
  CREATE INDEX "_cookie_consent_v_version_policy_version_policy_file_idx" ON "payload"."_cookie_consent_v" USING btree ("version_policy_file_id");
  CREATE INDEX "_cookie_consent_v_version_policy_version_policy_division_idx" ON "payload"."_cookie_consent_v" USING btree ("version_policy_division_id");
  CREATE INDEX "_cookie_consent_v_version_version__status_idx" ON "payload"."_cookie_consent_v" USING btree ("version__status");
  CREATE INDEX "_cookie_consent_v_created_at_idx" ON "payload"."_cookie_consent_v" USING btree ("created_at");
  CREATE INDEX "_cookie_consent_v_updated_at_idx" ON "payload"."_cookie_consent_v" USING btree ("updated_at");
  CREATE INDEX "_cookie_consent_v_snapshot_idx" ON "payload"."_cookie_consent_v" USING btree ("snapshot");
  CREATE INDEX "_cookie_consent_v_published_locale_idx" ON "payload"."_cookie_consent_v" USING btree ("published_locale");
  CREATE INDEX "_cookie_consent_v_latest_idx" ON "payload"."_cookie_consent_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_cookie_consent_v_locales_locale_parent_id_unique" ON "payload"."_cookie_consent_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_cookie_consent_v_locales_parent_id_idx" ON "payload"."_cookie_consent_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_cookie_consent_v_rels_order_idx" ON "payload"."_cookie_consent_v_rels" USING btree ("order");
  CREATE INDEX "_cookie_consent_v_rels_parent_idx" ON "payload"."_cookie_consent_v_rels" USING btree ("parent_id");
  CREATE INDEX "_cookie_consent_v_rels_path_idx" ON "payload"."_cookie_consent_v_rels" USING btree ("path");
  CREATE INDEX "_cookie_consent_v_rels_divisions_id_idx" ON "payload"."_cookie_consent_v_rels" USING btree ("divisions_id");
  CREATE INDEX "_cookie_consent_v_rels_insights_id_idx" ON "payload"."_cookie_consent_v_rels" USING btree ("insights_id");
  CREATE INDEX "_cookie_consent_v_rels_jobs_id_idx" ON "payload"."_cookie_consent_v_rels" USING btree ("jobs_id");
  CREATE INDEX "_cookie_consent_v_rels_projects_id_idx" ON "payload"."_cookie_consent_v_rels" USING btree ("projects_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "payload"."pages_blocks_hero_field" CASCADE;
  DROP TABLE "payload"."pages_blocks_hero_field_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_split_images" CASCADE;
  DROP TABLE "payload"."pages_blocks_split" CASCADE;
  DROP TABLE "payload"."pages_blocks_split_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_intro_figures" CASCADE;
  DROP TABLE "payload"."pages_blocks_intro_figures_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_intro" CASCADE;
  DROP TABLE "payload"."pages_blocks_intro_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_tile_image" CASCADE;
  DROP TABLE "payload"."pages_blocks_pictures_images" CASCADE;
  DROP TABLE "payload"."pages_blocks_pictures" CASCADE;
  DROP TABLE "payload"."pages_blocks_rich_text" CASCADE;
  DROP TABLE "payload"."pages_blocks_rich_text_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_stat_groups_groups_figures" CASCADE;
  DROP TABLE "payload"."pages_blocks_stat_groups_groups_figures_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_stat_groups_groups" CASCADE;
  DROP TABLE "payload"."pages_blocks_stat_groups_groups_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_stat_groups" CASCADE;
  DROP TABLE "payload"."pages_blocks_stat_groups_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_figure_grid_items" CASCADE;
  DROP TABLE "payload"."pages_blocks_figure_grid_items_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_figure_grid" CASCADE;
  DROP TABLE "payload"."pages_blocks_figure_grid_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_numbered_list_items" CASCADE;
  DROP TABLE "payload"."pages_blocks_numbered_list_items_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_numbered_list" CASCADE;
  DROP TABLE "payload"."pages_blocks_numbered_list_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_row_list_rows" CASCADE;
  DROP TABLE "payload"."pages_blocks_row_list_rows_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_row_list" CASCADE;
  DROP TABLE "payload"."pages_blocks_row_list_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_item_grid_items" CASCADE;
  DROP TABLE "payload"."pages_blocks_item_grid_items_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_item_grid" CASCADE;
  DROP TABLE "payload"."pages_blocks_item_grid_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_timeline" CASCADE;
  DROP TABLE "payload"."pages_blocks_timeline_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_leaders_slider" CASCADE;
  DROP TABLE "payload"."pages_blocks_leaders_slider_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_insights_grid" CASCADE;
  DROP TABLE "payload"."pages_blocks_insights_grid_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_jobs_list" CASCADE;
  DROP TABLE "payload"."pages_blocks_jobs_list_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_downloads_list" CASCADE;
  DROP TABLE "payload"."pages_blocks_downloads_list_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_cta_band_ctas" CASCADE;
  DROP TABLE "payload"."pages_blocks_cta_band_ctas_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_cta_band" CASCADE;
  DROP TABLE "payload"."pages_blocks_cta_band_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_enquiry_band" CASCADE;
  DROP TABLE "payload"."pages_blocks_enquiry_band_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_contact_block" CASCADE;
  DROP TABLE "payload"."pages_blocks_contact_block_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_careers_band" CASCADE;
  DROP TABLE "payload"."pages_blocks_careers_band_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_careers_apply" CASCADE;
  DROP TABLE "payload"."pages_blocks_careers_apply_locales" CASCADE;
  DROP TABLE "payload"."pages_breadcrumbs" CASCADE;
  DROP TABLE "payload"."pages" CASCADE;
  DROP TABLE "payload"."pages_locales" CASCADE;
  DROP TABLE "payload"."pages_rels" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_hero_field" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_hero_field_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_split_images" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_split" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_split_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_intro_figures" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_intro_figures_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_intro" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_intro_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_tile_image" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_pictures_images" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_pictures" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_rich_text" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_rich_text_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_stat_groups_groups_figures" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_stat_groups_groups_figures_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_stat_groups_groups" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_stat_groups_groups_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_stat_groups" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_stat_groups_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_figure_grid_items" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_figure_grid_items_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_figure_grid" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_figure_grid_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_numbered_list_items" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_numbered_list_items_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_numbered_list" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_numbered_list_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_row_list_rows" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_row_list_rows_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_row_list" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_row_list_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_item_grid_items" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_item_grid_items_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_item_grid" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_item_grid_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_timeline" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_timeline_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_leaders_slider" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_leaders_slider_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_insights_grid" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_insights_grid_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_jobs_list" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_jobs_list_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_downloads_list" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_downloads_list_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_cta_band_ctas" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_cta_band_ctas_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_cta_band" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_cta_band_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_enquiry_band" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_enquiry_band_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_contact_block" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_contact_block_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_careers_band" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_careers_band_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_careers_apply" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_careers_apply_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_version_breadcrumbs" CASCADE;
  DROP TABLE "payload"."_pages_v" CASCADE;
  DROP TABLE "payload"."_pages_v_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_rels" CASCADE;
  DROP TABLE "payload"."in_text" CASCADE;
  DROP TABLE "payload"."in_text_locales" CASCADE;
  DROP TABLE "payload"."in_image" CASCADE;
  DROP TABLE "payload"."in_figure" CASCADE;
  DROP TABLE "payload"."in_figure_locales" CASCADE;
  DROP TABLE "payload"."in_quote" CASCADE;
  DROP TABLE "payload"."in_quote_locales" CASCADE;
  DROP TABLE "payload"."in_stat" CASCADE;
  DROP TABLE "payload"."in_stat_locales" CASCADE;
  DROP TABLE "payload"."in_cta" CASCADE;
  DROP TABLE "payload"."in_cta_locales" CASCADE;
  DROP TABLE "payload"."in_gallery_images" CASCADE;
  DROP TABLE "payload"."in_gallery_images_locales" CASCADE;
  DROP TABLE "payload"."in_gallery" CASCADE;
  DROP TABLE "payload"."insights" CASCADE;
  DROP TABLE "payload"."insights_locales" CASCADE;
  DROP TABLE "payload"."insights_rels" CASCADE;
  DROP TABLE "payload"."_in_text_v" CASCADE;
  DROP TABLE "payload"."_in_text_v_locales" CASCADE;
  DROP TABLE "payload"."_in_image_v" CASCADE;
  DROP TABLE "payload"."_in_figure_v" CASCADE;
  DROP TABLE "payload"."_in_figure_v_locales" CASCADE;
  DROP TABLE "payload"."_in_quote_v" CASCADE;
  DROP TABLE "payload"."_in_quote_v_locales" CASCADE;
  DROP TABLE "payload"."_in_stat_v" CASCADE;
  DROP TABLE "payload"."_in_stat_v_locales" CASCADE;
  DROP TABLE "payload"."_in_cta_v" CASCADE;
  DROP TABLE "payload"."_in_cta_v_locales" CASCADE;
  DROP TABLE "payload"."_in_gallery_v_images" CASCADE;
  DROP TABLE "payload"."_in_gallery_v_images_locales" CASCADE;
  DROP TABLE "payload"."_in_gallery_v" CASCADE;
  DROP TABLE "payload"."_insights_v" CASCADE;
  DROP TABLE "payload"."_insights_v_locales" CASCADE;
  DROP TABLE "payload"."_insights_v_rels" CASCADE;
  DROP TABLE "payload"."projects" CASCADE;
  DROP TABLE "payload"."projects_locales" CASCADE;
  DROP TABLE "payload"."projects_rels" CASCADE;
  DROP TABLE "payload"."_projects_v" CASCADE;
  DROP TABLE "payload"."_projects_v_locales" CASCADE;
  DROP TABLE "payload"."_projects_v_rels" CASCADE;
  DROP TABLE "payload"."downloads" CASCADE;
  DROP TABLE "payload"."downloads_locales" CASCADE;
  DROP TABLE "payload"."_downloads_v" CASCADE;
  DROP TABLE "payload"."_downloads_v_locales" CASCADE;
  DROP TABLE "payload"."divisions_more_lines" CASCADE;
  DROP TABLE "payload"."divisions_more_lines_locales" CASCADE;
  DROP TABLE "payload"."divisions_enquiry_emails" CASCADE;
  DROP TABLE "payload"."divisions" CASCADE;
  DROP TABLE "payload"."divisions_locales" CASCADE;
  DROP TABLE "payload"."_divisions_v_version_more_lines" CASCADE;
  DROP TABLE "payload"."_divisions_v_version_more_lines_locales" CASCADE;
  DROP TABLE "payload"."_divisions_v_version_enquiry_emails" CASCADE;
  DROP TABLE "payload"."_divisions_v" CASCADE;
  DROP TABLE "payload"."_divisions_v_locales" CASCADE;
  DROP TABLE "payload"."stats" CASCADE;
  DROP TABLE "payload"."stats_locales" CASCADE;
  DROP TABLE "payload"."_stats_v" CASCADE;
  DROP TABLE "payload"."_stats_v_locales" CASCADE;
  DROP TABLE "payload"."people" CASCADE;
  DROP TABLE "payload"."people_locales" CASCADE;
  DROP TABLE "payload"."_people_v" CASCADE;
  DROP TABLE "payload"."_people_v_locales" CASCADE;
  DROP TABLE "payload"."milestones" CASCADE;
  DROP TABLE "payload"."milestones_locales" CASCADE;
  DROP TABLE "payload"."_milestones_v" CASCADE;
  DROP TABLE "payload"."_milestones_v_locales" CASCADE;
  DROP TABLE "payload"."sectors" CASCADE;
  DROP TABLE "payload"."sectors_locales" CASCADE;
  DROP TABLE "payload"."_sectors_v" CASCADE;
  DROP TABLE "payload"."_sectors_v_locales" CASCADE;
  DROP TABLE "payload"."clients" CASCADE;
  DROP TABLE "payload"."clients_locales" CASCADE;
  DROP TABLE "payload"."_clients_v" CASCADE;
  DROP TABLE "payload"."_clients_v_locales" CASCADE;
  DROP TABLE "payload"."jobs" CASCADE;
  DROP TABLE "payload"."jobs_locales" CASCADE;
  DROP TABLE "payload"."applications_notes" CASCADE;
  DROP TABLE "payload"."applications" CASCADE;
  DROP TABLE "payload"."leads_notes" CASCADE;
  DROP TABLE "payload"."leads" CASCADE;
  DROP TABLE "payload"."media" CASCADE;
  DROP TABLE "payload"."media_locales" CASCADE;
  DROP TABLE "payload"."private_files" CASCADE;
  DROP TABLE "payload"."download_files" CASCADE;
  DROP TABLE "payload"."users_roles" CASCADE;
  DROP TABLE "payload"."users_sessions" CASCADE;
  DROP TABLE "payload"."users" CASCADE;
  DROP TABLE "payload"."users_rels" CASCADE;
  DROP TABLE "payload"."audit_logs" CASCADE;
  DROP TABLE "payload"."webhooks_events" CASCADE;
  DROP TABLE "payload"."webhooks" CASCADE;
  DROP TABLE "payload"."review_notes" CASCADE;
  DROP TABLE "payload"."redirects" CASCADE;
  DROP TABLE "payload"."redirects_rels" CASCADE;
  DROP TABLE "payload"."forms_blocks_checkbox" CASCADE;
  DROP TABLE "payload"."forms_blocks_checkbox_locales" CASCADE;
  DROP TABLE "payload"."forms_blocks_country" CASCADE;
  DROP TABLE "payload"."forms_blocks_country_locales" CASCADE;
  DROP TABLE "payload"."forms_blocks_email" CASCADE;
  DROP TABLE "payload"."forms_blocks_email_locales" CASCADE;
  DROP TABLE "payload"."forms_blocks_message" CASCADE;
  DROP TABLE "payload"."forms_blocks_message_locales" CASCADE;
  DROP TABLE "payload"."forms_blocks_number" CASCADE;
  DROP TABLE "payload"."forms_blocks_number_locales" CASCADE;
  DROP TABLE "payload"."forms_blocks_select_options" CASCADE;
  DROP TABLE "payload"."forms_blocks_select_options_locales" CASCADE;
  DROP TABLE "payload"."forms_blocks_select" CASCADE;
  DROP TABLE "payload"."forms_blocks_select_locales" CASCADE;
  DROP TABLE "payload"."forms_blocks_state" CASCADE;
  DROP TABLE "payload"."forms_blocks_state_locales" CASCADE;
  DROP TABLE "payload"."forms_blocks_text" CASCADE;
  DROP TABLE "payload"."forms_blocks_text_locales" CASCADE;
  DROP TABLE "payload"."forms_blocks_textarea" CASCADE;
  DROP TABLE "payload"."forms_blocks_textarea_locales" CASCADE;
  DROP TABLE "payload"."forms_blocks_consent" CASCADE;
  DROP TABLE "payload"."forms_blocks_consent_locales" CASCADE;
  DROP TABLE "payload"."forms_routing_rules" CASCADE;
  DROP TABLE "payload"."forms" CASCADE;
  DROP TABLE "payload"."forms_locales" CASCADE;
  DROP TABLE "payload"."forms_texts" CASCADE;
  DROP TABLE "payload"."form_submissions_submission_data" CASCADE;
  DROP TABLE "payload"."form_submissions" CASCADE;
  DROP TABLE "payload"."search" CASCADE;
  DROP TABLE "payload"."search_locales" CASCADE;
  DROP TABLE "payload"."search_rels" CASCADE;
  DROP TABLE "payload"."payload_kv" CASCADE;
  DROP TABLE "payload"."payload_jobs_log" CASCADE;
  DROP TABLE "payload"."payload_jobs" CASCADE;
  DROP TABLE "payload"."payload_folders_folder_type" CASCADE;
  DROP TABLE "payload"."payload_folders" CASCADE;
  DROP TABLE "payload"."payload_locked_documents" CASCADE;
  DROP TABLE "payload"."payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload"."payload_preferences" CASCADE;
  DROP TABLE "payload"."payload_preferences_rels" CASCADE;
  DROP TABLE "payload"."payload_migrations" CASCADE;
  DROP TABLE "payload"."header_items_children" CASCADE;
  DROP TABLE "payload"."header_items_children_locales" CASCADE;
  DROP TABLE "payload"."header_items" CASCADE;
  DROP TABLE "payload"."header_items_locales" CASCADE;
  DROP TABLE "payload"."header" CASCADE;
  DROP TABLE "payload"."header_locales" CASCADE;
  DROP TABLE "payload"."header_rels" CASCADE;
  DROP TABLE "payload"."_header_v_version_items_children" CASCADE;
  DROP TABLE "payload"."_header_v_version_items_children_locales" CASCADE;
  DROP TABLE "payload"."_header_v_version_items" CASCADE;
  DROP TABLE "payload"."_header_v_version_items_locales" CASCADE;
  DROP TABLE "payload"."_header_v" CASCADE;
  DROP TABLE "payload"."_header_v_locales" CASCADE;
  DROP TABLE "payload"."_header_v_rels" CASCADE;
  DROP TABLE "payload"."footer_columns_links" CASCADE;
  DROP TABLE "payload"."footer_columns_links_locales" CASCADE;
  DROP TABLE "payload"."footer_columns" CASCADE;
  DROP TABLE "payload"."footer_social_links" CASCADE;
  DROP TABLE "payload"."footer_legal" CASCADE;
  DROP TABLE "payload"."footer_legal_locales" CASCADE;
  DROP TABLE "payload"."footer" CASCADE;
  DROP TABLE "payload"."footer_locales" CASCADE;
  DROP TABLE "payload"."footer_rels" CASCADE;
  DROP TABLE "payload"."_footer_v_version_columns_links" CASCADE;
  DROP TABLE "payload"."_footer_v_version_columns_links_locales" CASCADE;
  DROP TABLE "payload"."_footer_v_version_columns" CASCADE;
  DROP TABLE "payload"."_footer_v_version_social_links" CASCADE;
  DROP TABLE "payload"."_footer_v_version_legal" CASCADE;
  DROP TABLE "payload"."_footer_v_version_legal_locales" CASCADE;
  DROP TABLE "payload"."_footer_v" CASCADE;
  DROP TABLE "payload"."_footer_v_locales" CASCADE;
  DROP TABLE "payload"."_footer_v_rels" CASCADE;
  DROP TABLE "payload"."site_settings_contact_emails" CASCADE;
  DROP TABLE "payload"."site_settings_contact_emails_locales" CASCADE;
  DROP TABLE "payload"."site_settings_contact_phones" CASCADE;
  DROP TABLE "payload"."site_settings_contact_phones_locales" CASCADE;
  DROP TABLE "payload"."site_settings_motion_disabled" CASCADE;
  DROP TABLE "payload"."site_settings" CASCADE;
  DROP TABLE "payload"."site_settings_locales" CASCADE;
  DROP TABLE "payload"."ui_strings" CASCADE;
  DROP TABLE "payload"."ui_strings_locales" CASCADE;
  DROP TABLE "payload"."_ui_strings_v" CASCADE;
  DROP TABLE "payload"."_ui_strings_v_locales" CASCADE;
  DROP TABLE "payload"."module_strings" CASCADE;
  DROP TABLE "payload"."module_strings_locales" CASCADE;
  DROP TABLE "payload"."_module_strings_v" CASCADE;
  DROP TABLE "payload"."_module_strings_v_locales" CASCADE;
  DROP TABLE "payload"."announcement_bar" CASCADE;
  DROP TABLE "payload"."announcement_bar_locales" CASCADE;
  DROP TABLE "payload"."announcement_bar_rels" CASCADE;
  DROP TABLE "payload"."_announcement_bar_v" CASCADE;
  DROP TABLE "payload"."_announcement_bar_v_locales" CASCADE;
  DROP TABLE "payload"."_announcement_bar_v_rels" CASCADE;
  DROP TABLE "payload"."cookie_consent_categories" CASCADE;
  DROP TABLE "payload"."cookie_consent_categories_locales" CASCADE;
  DROP TABLE "payload"."cookie_consent" CASCADE;
  DROP TABLE "payload"."cookie_consent_locales" CASCADE;
  DROP TABLE "payload"."cookie_consent_rels" CASCADE;
  DROP TABLE "payload"."_cookie_consent_v_version_categories" CASCADE;
  DROP TABLE "payload"."_cookie_consent_v_version_categories_locales" CASCADE;
  DROP TABLE "payload"."_cookie_consent_v" CASCADE;
  DROP TABLE "payload"."_cookie_consent_v_locales" CASCADE;
  DROP TABLE "payload"."_cookie_consent_v_rels" CASCADE;
  DROP TABLE "payload"."payload_jobs_stats" CASCADE;
  DROP TYPE "payload"."_locales";
  DROP TYPE "payload"."enum_pages_blocks_hero_field_pattern";
  DROP TYPE "payload"."enum_pages_blocks_hero_field_section_theme";
  DROP TYPE "payload"."enum_pages_blocks_hero_field_section_spacing_top";
  DROP TYPE "payload"."enum_pages_blocks_hero_field_section_spacing_bottom";
  DROP TYPE "payload"."enum_pages_blocks_hero_field_section_snap";
  DROP TYPE "payload"."enum_pages_blocks_hero_field_section_hide_on";
  DROP TYPE "payload"."enum_pages_blocks_hero_field_section_motion";
  DROP TYPE "payload"."enum_pages_blocks_split_images_pattern";
  DROP TYPE "payload"."enum_pages_blocks_split_header_layout";
  DROP TYPE "payload"."enum_pages_blocks_split_header_cta_type";
  DROP TYPE "payload"."enum_pages_blocks_split_header_cta_style";
  DROP TYPE "payload"."enum_pages_blocks_split_pictures";
  DROP TYPE "payload"."enum_pages_blocks_split_section_theme";
  DROP TYPE "payload"."enum_pages_blocks_split_section_spacing_top";
  DROP TYPE "payload"."enum_pages_blocks_split_section_spacing_bottom";
  DROP TYPE "payload"."enum_pages_blocks_split_section_snap";
  DROP TYPE "payload"."enum_pages_blocks_split_section_hide_on";
  DROP TYPE "payload"."enum_pages_blocks_split_section_motion";
  DROP TYPE "payload"."enum_pages_blocks_intro_extra";
  DROP TYPE "payload"."enum_pages_blocks_intro_section_theme";
  DROP TYPE "payload"."enum_pages_blocks_intro_section_spacing_top";
  DROP TYPE "payload"."enum_pages_blocks_intro_section_spacing_bottom";
  DROP TYPE "payload"."enum_pages_blocks_intro_section_snap";
  DROP TYPE "payload"."enum_pages_blocks_intro_section_hide_on";
  DROP TYPE "payload"."enum_pages_blocks_intro_section_motion";
  DROP TYPE "payload"."enum_pages_blocks_tile_image_edge";
  DROP TYPE "payload"."enum_pages_blocks_tile_image_section_theme";
  DROP TYPE "payload"."enum_pages_blocks_tile_image_section_spacing_top";
  DROP TYPE "payload"."enum_pages_blocks_tile_image_section_spacing_bottom";
  DROP TYPE "payload"."enum_pages_blocks_tile_image_section_snap";
  DROP TYPE "payload"."enum_pages_blocks_tile_image_section_hide_on";
  DROP TYPE "payload"."enum_pages_blocks_tile_image_section_motion";
  DROP TYPE "payload"."enum_pages_blocks_pictures_images_pattern";
  DROP TYPE "payload"."enum_pages_blocks_pictures_pictures";
  DROP TYPE "payload"."enum_pages_blocks_pictures_section_theme";
  DROP TYPE "payload"."enum_pages_blocks_pictures_section_spacing_top";
  DROP TYPE "payload"."enum_pages_blocks_pictures_section_spacing_bottom";
  DROP TYPE "payload"."enum_pages_blocks_pictures_section_snap";
  DROP TYPE "payload"."enum_pages_blocks_pictures_section_hide_on";
  DROP TYPE "payload"."enum_pages_blocks_pictures_section_motion";
  DROP TYPE "payload"."enum_pages_blocks_rich_text_section_theme";
  DROP TYPE "payload"."enum_pages_blocks_rich_text_section_spacing_top";
  DROP TYPE "payload"."enum_pages_blocks_rich_text_section_spacing_bottom";
  DROP TYPE "payload"."enum_pages_blocks_rich_text_section_snap";
  DROP TYPE "payload"."enum_pages_blocks_rich_text_section_hide_on";
  DROP TYPE "payload"."enum_pages_blocks_rich_text_section_motion";
  DROP TYPE "payload"."enum_pages_blocks_stat_groups_section_theme";
  DROP TYPE "payload"."enum_pages_blocks_stat_groups_section_spacing_top";
  DROP TYPE "payload"."enum_pages_blocks_stat_groups_section_spacing_bottom";
  DROP TYPE "payload"."enum_pages_blocks_stat_groups_section_snap";
  DROP TYPE "payload"."enum_pages_blocks_stat_groups_section_hide_on";
  DROP TYPE "payload"."enum_pages_blocks_stat_groups_section_motion";
  DROP TYPE "payload"."enum_pages_blocks_figure_grid_header_layout";
  DROP TYPE "payload"."enum_pages_blocks_figure_grid_header_cta_type";
  DROP TYPE "payload"."enum_pages_blocks_figure_grid_header_cta_style";
  DROP TYPE "payload"."enum_pages_blocks_figure_grid_size";
  DROP TYPE "payload"."enum_pages_blocks_figure_grid_pattern";
  DROP TYPE "payload"."enum_pages_blocks_figure_grid_section_theme";
  DROP TYPE "payload"."enum_pages_blocks_figure_grid_section_spacing_top";
  DROP TYPE "payload"."enum_pages_blocks_figure_grid_section_spacing_bottom";
  DROP TYPE "payload"."enum_pages_blocks_figure_grid_section_snap";
  DROP TYPE "payload"."enum_pages_blocks_figure_grid_section_hide_on";
  DROP TYPE "payload"."enum_pages_blocks_figure_grid_section_motion";
  DROP TYPE "payload"."enum_pages_blocks_numbered_list_header_layout";
  DROP TYPE "payload"."enum_pages_blocks_numbered_list_header_cta_type";
  DROP TYPE "payload"."enum_pages_blocks_numbered_list_header_cta_style";
  DROP TYPE "payload"."enum_pages_blocks_numbered_list_source";
  DROP TYPE "payload"."enum_pages_blocks_numbered_list_size";
  DROP TYPE "payload"."enum_pages_blocks_numbered_list_section_theme";
  DROP TYPE "payload"."enum_pages_blocks_numbered_list_section_spacing_top";
  DROP TYPE "payload"."enum_pages_blocks_numbered_list_section_spacing_bottom";
  DROP TYPE "payload"."enum_pages_blocks_numbered_list_section_snap";
  DROP TYPE "payload"."enum_pages_blocks_numbered_list_section_hide_on";
  DROP TYPE "payload"."enum_pages_blocks_numbered_list_section_motion";
  DROP TYPE "payload"."enum_pages_blocks_row_list_header_layout";
  DROP TYPE "payload"."enum_pages_blocks_row_list_header_cta_type";
  DROP TYPE "payload"."enum_pages_blocks_row_list_header_cta_style";
  DROP TYPE "payload"."enum_pages_blocks_row_list_section_theme";
  DROP TYPE "payload"."enum_pages_blocks_row_list_section_spacing_top";
  DROP TYPE "payload"."enum_pages_blocks_row_list_section_spacing_bottom";
  DROP TYPE "payload"."enum_pages_blocks_row_list_section_snap";
  DROP TYPE "payload"."enum_pages_blocks_row_list_section_hide_on";
  DROP TYPE "payload"."enum_pages_blocks_row_list_section_motion";
  DROP TYPE "payload"."enum_pages_blocks_item_grid_items_pattern";
  DROP TYPE "payload"."enum_pages_blocks_item_grid_header_layout";
  DROP TYPE "payload"."enum_pages_blocks_item_grid_header_cta_type";
  DROP TYPE "payload"."enum_pages_blocks_item_grid_header_cta_style";
  DROP TYPE "payload"."enum_pages_blocks_item_grid_section_theme";
  DROP TYPE "payload"."enum_pages_blocks_item_grid_section_spacing_top";
  DROP TYPE "payload"."enum_pages_blocks_item_grid_section_spacing_bottom";
  DROP TYPE "payload"."enum_pages_blocks_item_grid_section_snap";
  DROP TYPE "payload"."enum_pages_blocks_item_grid_section_hide_on";
  DROP TYPE "payload"."enum_pages_blocks_item_grid_section_motion";
  DROP TYPE "payload"."enum_pages_blocks_timeline_header_layout";
  DROP TYPE "payload"."enum_pages_blocks_timeline_header_cta_type";
  DROP TYPE "payload"."enum_pages_blocks_timeline_header_cta_style";
  DROP TYPE "payload"."enum_pages_blocks_timeline_section_theme";
  DROP TYPE "payload"."enum_pages_blocks_timeline_section_spacing_top";
  DROP TYPE "payload"."enum_pages_blocks_timeline_section_spacing_bottom";
  DROP TYPE "payload"."enum_pages_blocks_timeline_section_snap";
  DROP TYPE "payload"."enum_pages_blocks_timeline_section_hide_on";
  DROP TYPE "payload"."enum_pages_blocks_timeline_section_motion";
  DROP TYPE "payload"."enum_pages_blocks_leaders_slider_header_layout";
  DROP TYPE "payload"."enum_pages_blocks_leaders_slider_header_cta_type";
  DROP TYPE "payload"."enum_pages_blocks_leaders_slider_header_cta_style";
  DROP TYPE "payload"."enum_pages_blocks_leaders_slider_section_theme";
  DROP TYPE "payload"."enum_pages_blocks_leaders_slider_section_spacing_top";
  DROP TYPE "payload"."enum_pages_blocks_leaders_slider_section_spacing_bottom";
  DROP TYPE "payload"."enum_pages_blocks_leaders_slider_section_snap";
  DROP TYPE "payload"."enum_pages_blocks_leaders_slider_section_hide_on";
  DROP TYPE "payload"."enum_pages_blocks_leaders_slider_section_motion";
  DROP TYPE "payload"."enum_pages_blocks_insights_grid_header_layout";
  DROP TYPE "payload"."enum_pages_blocks_insights_grid_header_cta_type";
  DROP TYPE "payload"."enum_pages_blocks_insights_grid_header_cta_style";
  DROP TYPE "payload"."enum_pages_blocks_insights_grid_type";
  DROP TYPE "payload"."enum_pages_blocks_insights_grid_section_theme";
  DROP TYPE "payload"."enum_pages_blocks_insights_grid_section_spacing_top";
  DROP TYPE "payload"."enum_pages_blocks_insights_grid_section_spacing_bottom";
  DROP TYPE "payload"."enum_pages_blocks_insights_grid_section_snap";
  DROP TYPE "payload"."enum_pages_blocks_insights_grid_section_hide_on";
  DROP TYPE "payload"."enum_pages_blocks_insights_grid_section_motion";
  DROP TYPE "payload"."enum_pages_blocks_jobs_list_header_layout";
  DROP TYPE "payload"."enum_pages_blocks_jobs_list_header_cta_type";
  DROP TYPE "payload"."enum_pages_blocks_jobs_list_header_cta_style";
  DROP TYPE "payload"."enum_pages_blocks_jobs_list_section_theme";
  DROP TYPE "payload"."enum_pages_blocks_jobs_list_section_spacing_top";
  DROP TYPE "payload"."enum_pages_blocks_jobs_list_section_spacing_bottom";
  DROP TYPE "payload"."enum_pages_blocks_jobs_list_section_snap";
  DROP TYPE "payload"."enum_pages_blocks_jobs_list_section_hide_on";
  DROP TYPE "payload"."enum_pages_blocks_jobs_list_section_motion";
  DROP TYPE "payload"."enum_pages_blocks_downloads_list_header_layout";
  DROP TYPE "payload"."enum_pages_blocks_downloads_list_header_cta_type";
  DROP TYPE "payload"."enum_pages_blocks_downloads_list_header_cta_style";
  DROP TYPE "payload"."enum_pages_blocks_downloads_list_type";
  DROP TYPE "payload"."enum_pages_blocks_downloads_list_section_theme";
  DROP TYPE "payload"."enum_pages_blocks_downloads_list_section_spacing_top";
  DROP TYPE "payload"."enum_pages_blocks_downloads_list_section_spacing_bottom";
  DROP TYPE "payload"."enum_pages_blocks_downloads_list_section_snap";
  DROP TYPE "payload"."enum_pages_blocks_downloads_list_section_hide_on";
  DROP TYPE "payload"."enum_pages_blocks_downloads_list_section_motion";
  DROP TYPE "payload"."enum_pages_blocks_cta_band_ctas_cta_type";
  DROP TYPE "payload"."enum_pages_blocks_cta_band_ctas_cta_style";
  DROP TYPE "payload"."enum_pages_blocks_cta_band_section_theme";
  DROP TYPE "payload"."enum_pages_blocks_cta_band_section_spacing_top";
  DROP TYPE "payload"."enum_pages_blocks_cta_band_section_spacing_bottom";
  DROP TYPE "payload"."enum_pages_blocks_cta_band_section_snap";
  DROP TYPE "payload"."enum_pages_blocks_cta_band_section_hide_on";
  DROP TYPE "payload"."enum_pages_blocks_cta_band_section_motion";
  DROP TYPE "payload"."enum_pages_blocks_enquiry_band_section_theme";
  DROP TYPE "payload"."enum_pages_blocks_enquiry_band_section_spacing_top";
  DROP TYPE "payload"."enum_pages_blocks_enquiry_band_section_spacing_bottom";
  DROP TYPE "payload"."enum_pages_blocks_enquiry_band_section_snap";
  DROP TYPE "payload"."enum_pages_blocks_enquiry_band_section_hide_on";
  DROP TYPE "payload"."enum_pages_blocks_enquiry_band_section_motion";
  DROP TYPE "payload"."enum_pages_blocks_contact_block_section_theme";
  DROP TYPE "payload"."enum_pages_blocks_contact_block_section_spacing_top";
  DROP TYPE "payload"."enum_pages_blocks_contact_block_section_spacing_bottom";
  DROP TYPE "payload"."enum_pages_blocks_contact_block_section_snap";
  DROP TYPE "payload"."enum_pages_blocks_contact_block_section_hide_on";
  DROP TYPE "payload"."enum_pages_blocks_contact_block_section_motion";
  DROP TYPE "payload"."enum_pages_blocks_careers_band_header_layout";
  DROP TYPE "payload"."enum_pages_blocks_careers_band_header_cta_type";
  DROP TYPE "payload"."enum_pages_blocks_careers_band_header_cta_style";
  DROP TYPE "payload"."enum_pages_blocks_careers_band_section_theme";
  DROP TYPE "payload"."enum_pages_blocks_careers_band_section_spacing_top";
  DROP TYPE "payload"."enum_pages_blocks_careers_band_section_spacing_bottom";
  DROP TYPE "payload"."enum_pages_blocks_careers_band_section_snap";
  DROP TYPE "payload"."enum_pages_blocks_careers_band_section_hide_on";
  DROP TYPE "payload"."enum_pages_blocks_careers_band_section_motion";
  DROP TYPE "payload"."enum_pages_blocks_careers_apply_section_theme";
  DROP TYPE "payload"."enum_pages_blocks_careers_apply_section_spacing_top";
  DROP TYPE "payload"."enum_pages_blocks_careers_apply_section_spacing_bottom";
  DROP TYPE "payload"."enum_pages_blocks_careers_apply_section_snap";
  DROP TYPE "payload"."enum_pages_blocks_careers_apply_section_hide_on";
  DROP TYPE "payload"."enum_pages_blocks_careers_apply_section_motion";
  DROP TYPE "payload"."enum_pages_review_status";
  DROP TYPE "payload"."enum_pages_status";
  DROP TYPE "payload"."enum__pages_v_blocks_hero_field_pattern";
  DROP TYPE "payload"."enum__pages_v_blocks_hero_field_section_theme";
  DROP TYPE "payload"."enum__pages_v_blocks_hero_field_section_spacing_top";
  DROP TYPE "payload"."enum__pages_v_blocks_hero_field_section_spacing_bottom";
  DROP TYPE "payload"."enum__pages_v_blocks_hero_field_section_snap";
  DROP TYPE "payload"."enum__pages_v_blocks_hero_field_section_hide_on";
  DROP TYPE "payload"."enum__pages_v_blocks_hero_field_section_motion";
  DROP TYPE "payload"."enum__pages_v_blocks_split_images_pattern";
  DROP TYPE "payload"."enum__pages_v_blocks_split_header_layout";
  DROP TYPE "payload"."enum__pages_v_blocks_split_header_cta_type";
  DROP TYPE "payload"."enum__pages_v_blocks_split_header_cta_style";
  DROP TYPE "payload"."enum__pages_v_blocks_split_pictures";
  DROP TYPE "payload"."enum__pages_v_blocks_split_section_theme";
  DROP TYPE "payload"."enum__pages_v_blocks_split_section_spacing_top";
  DROP TYPE "payload"."enum__pages_v_blocks_split_section_spacing_bottom";
  DROP TYPE "payload"."enum__pages_v_blocks_split_section_snap";
  DROP TYPE "payload"."enum__pages_v_blocks_split_section_hide_on";
  DROP TYPE "payload"."enum__pages_v_blocks_split_section_motion";
  DROP TYPE "payload"."enum__pages_v_blocks_intro_extra";
  DROP TYPE "payload"."enum__pages_v_blocks_intro_section_theme";
  DROP TYPE "payload"."enum__pages_v_blocks_intro_section_spacing_top";
  DROP TYPE "payload"."enum__pages_v_blocks_intro_section_spacing_bottom";
  DROP TYPE "payload"."enum__pages_v_blocks_intro_section_snap";
  DROP TYPE "payload"."enum__pages_v_blocks_intro_section_hide_on";
  DROP TYPE "payload"."enum__pages_v_blocks_intro_section_motion";
  DROP TYPE "payload"."enum__pages_v_blocks_tile_image_edge";
  DROP TYPE "payload"."enum__pages_v_blocks_tile_image_section_theme";
  DROP TYPE "payload"."enum__pages_v_blocks_tile_image_section_spacing_top";
  DROP TYPE "payload"."enum__pages_v_blocks_tile_image_section_spacing_bottom";
  DROP TYPE "payload"."enum__pages_v_blocks_tile_image_section_snap";
  DROP TYPE "payload"."enum__pages_v_blocks_tile_image_section_hide_on";
  DROP TYPE "payload"."enum__pages_v_blocks_tile_image_section_motion";
  DROP TYPE "payload"."enum__pages_v_blocks_pictures_images_pattern";
  DROP TYPE "payload"."enum__pages_v_blocks_pictures_pictures";
  DROP TYPE "payload"."enum__pages_v_blocks_pictures_section_theme";
  DROP TYPE "payload"."enum__pages_v_blocks_pictures_section_spacing_top";
  DROP TYPE "payload"."enum__pages_v_blocks_pictures_section_spacing_bottom";
  DROP TYPE "payload"."enum__pages_v_blocks_pictures_section_snap";
  DROP TYPE "payload"."enum__pages_v_blocks_pictures_section_hide_on";
  DROP TYPE "payload"."enum__pages_v_blocks_pictures_section_motion";
  DROP TYPE "payload"."enum__pages_v_blocks_rich_text_section_theme";
  DROP TYPE "payload"."enum__pages_v_blocks_rich_text_section_spacing_top";
  DROP TYPE "payload"."enum__pages_v_blocks_rich_text_section_spacing_bottom";
  DROP TYPE "payload"."enum__pages_v_blocks_rich_text_section_snap";
  DROP TYPE "payload"."enum__pages_v_blocks_rich_text_section_hide_on";
  DROP TYPE "payload"."enum__pages_v_blocks_rich_text_section_motion";
  DROP TYPE "payload"."enum__pages_v_blocks_stat_groups_section_theme";
  DROP TYPE "payload"."enum__pages_v_blocks_stat_groups_section_spacing_top";
  DROP TYPE "payload"."enum__pages_v_blocks_stat_groups_section_spacing_bottom";
  DROP TYPE "payload"."enum__pages_v_blocks_stat_groups_section_snap";
  DROP TYPE "payload"."enum__pages_v_blocks_stat_groups_section_hide_on";
  DROP TYPE "payload"."enum__pages_v_blocks_stat_groups_section_motion";
  DROP TYPE "payload"."enum__pages_v_blocks_figure_grid_header_layout";
  DROP TYPE "payload"."enum__pages_v_blocks_figure_grid_header_cta_type";
  DROP TYPE "payload"."enum__pages_v_blocks_figure_grid_header_cta_style";
  DROP TYPE "payload"."enum__pages_v_blocks_figure_grid_size";
  DROP TYPE "payload"."enum__pages_v_blocks_figure_grid_pattern";
  DROP TYPE "payload"."enum__pages_v_blocks_figure_grid_section_theme";
  DROP TYPE "payload"."enum__pages_v_blocks_figure_grid_section_spacing_top";
  DROP TYPE "payload"."enum__pages_v_blocks_figure_grid_section_spacing_bottom";
  DROP TYPE "payload"."enum__pages_v_blocks_figure_grid_section_snap";
  DROP TYPE "payload"."enum__pages_v_blocks_figure_grid_section_hide_on";
  DROP TYPE "payload"."enum__pages_v_blocks_figure_grid_section_motion";
  DROP TYPE "payload"."enum__pages_v_blocks_numbered_list_header_layout";
  DROP TYPE "payload"."enum__pages_v_blocks_numbered_list_header_cta_type";
  DROP TYPE "payload"."enum__pages_v_blocks_numbered_list_header_cta_style";
  DROP TYPE "payload"."enum__pages_v_blocks_numbered_list_source";
  DROP TYPE "payload"."enum__pages_v_blocks_numbered_list_size";
  DROP TYPE "payload"."enum__pages_v_blocks_numbered_list_section_theme";
  DROP TYPE "payload"."enum__pages_v_blocks_numbered_list_section_spacing_top";
  DROP TYPE "payload"."enum__pages_v_blocks_numbered_list_section_spacing_bottom";
  DROP TYPE "payload"."enum__pages_v_blocks_numbered_list_section_snap";
  DROP TYPE "payload"."enum__pages_v_blocks_numbered_list_section_hide_on";
  DROP TYPE "payload"."enum__pages_v_blocks_numbered_list_section_motion";
  DROP TYPE "payload"."enum__pages_v_blocks_row_list_header_layout";
  DROP TYPE "payload"."enum__pages_v_blocks_row_list_header_cta_type";
  DROP TYPE "payload"."enum__pages_v_blocks_row_list_header_cta_style";
  DROP TYPE "payload"."enum__pages_v_blocks_row_list_section_theme";
  DROP TYPE "payload"."enum__pages_v_blocks_row_list_section_spacing_top";
  DROP TYPE "payload"."enum__pages_v_blocks_row_list_section_spacing_bottom";
  DROP TYPE "payload"."enum__pages_v_blocks_row_list_section_snap";
  DROP TYPE "payload"."enum__pages_v_blocks_row_list_section_hide_on";
  DROP TYPE "payload"."enum__pages_v_blocks_row_list_section_motion";
  DROP TYPE "payload"."enum__pages_v_blocks_item_grid_items_pattern";
  DROP TYPE "payload"."enum__pages_v_blocks_item_grid_header_layout";
  DROP TYPE "payload"."enum__pages_v_blocks_item_grid_header_cta_type";
  DROP TYPE "payload"."enum__pages_v_blocks_item_grid_header_cta_style";
  DROP TYPE "payload"."enum__pages_v_blocks_item_grid_section_theme";
  DROP TYPE "payload"."enum__pages_v_blocks_item_grid_section_spacing_top";
  DROP TYPE "payload"."enum__pages_v_blocks_item_grid_section_spacing_bottom";
  DROP TYPE "payload"."enum__pages_v_blocks_item_grid_section_snap";
  DROP TYPE "payload"."enum__pages_v_blocks_item_grid_section_hide_on";
  DROP TYPE "payload"."enum__pages_v_blocks_item_grid_section_motion";
  DROP TYPE "payload"."enum__pages_v_blocks_timeline_header_layout";
  DROP TYPE "payload"."enum__pages_v_blocks_timeline_header_cta_type";
  DROP TYPE "payload"."enum__pages_v_blocks_timeline_header_cta_style";
  DROP TYPE "payload"."enum__pages_v_blocks_timeline_section_theme";
  DROP TYPE "payload"."enum__pages_v_blocks_timeline_section_spacing_top";
  DROP TYPE "payload"."enum__pages_v_blocks_timeline_section_spacing_bottom";
  DROP TYPE "payload"."enum__pages_v_blocks_timeline_section_snap";
  DROP TYPE "payload"."enum__pages_v_blocks_timeline_section_hide_on";
  DROP TYPE "payload"."enum__pages_v_blocks_timeline_section_motion";
  DROP TYPE "payload"."enum__pages_v_blocks_leaders_slider_header_layout";
  DROP TYPE "payload"."enum__pages_v_blocks_leaders_slider_header_cta_type";
  DROP TYPE "payload"."enum__pages_v_blocks_leaders_slider_header_cta_style";
  DROP TYPE "payload"."enum__pages_v_blocks_leaders_slider_section_theme";
  DROP TYPE "payload"."enum__pages_v_blocks_leaders_slider_section_spacing_top";
  DROP TYPE "payload"."enum__pages_v_blocks_leaders_slider_section_spacing_bottom";
  DROP TYPE "payload"."enum__pages_v_blocks_leaders_slider_section_snap";
  DROP TYPE "payload"."enum__pages_v_blocks_leaders_slider_section_hide_on";
  DROP TYPE "payload"."enum__pages_v_blocks_leaders_slider_section_motion";
  DROP TYPE "payload"."enum__pages_v_blocks_insights_grid_header_layout";
  DROP TYPE "payload"."enum__pages_v_blocks_insights_grid_header_cta_type";
  DROP TYPE "payload"."enum__pages_v_blocks_insights_grid_header_cta_style";
  DROP TYPE "payload"."enum__pages_v_blocks_insights_grid_type";
  DROP TYPE "payload"."enum__pages_v_blocks_insights_grid_section_theme";
  DROP TYPE "payload"."enum__pages_v_blocks_insights_grid_section_spacing_top";
  DROP TYPE "payload"."enum__pages_v_blocks_insights_grid_section_spacing_bottom";
  DROP TYPE "payload"."enum__pages_v_blocks_insights_grid_section_snap";
  DROP TYPE "payload"."enum__pages_v_blocks_insights_grid_section_hide_on";
  DROP TYPE "payload"."enum__pages_v_blocks_insights_grid_section_motion";
  DROP TYPE "payload"."enum__pages_v_blocks_jobs_list_header_layout";
  DROP TYPE "payload"."enum__pages_v_blocks_jobs_list_header_cta_type";
  DROP TYPE "payload"."enum__pages_v_blocks_jobs_list_header_cta_style";
  DROP TYPE "payload"."enum__pages_v_blocks_jobs_list_section_theme";
  DROP TYPE "payload"."enum__pages_v_blocks_jobs_list_section_spacing_top";
  DROP TYPE "payload"."enum__pages_v_blocks_jobs_list_section_spacing_bottom";
  DROP TYPE "payload"."enum__pages_v_blocks_jobs_list_section_snap";
  DROP TYPE "payload"."enum__pages_v_blocks_jobs_list_section_hide_on";
  DROP TYPE "payload"."enum__pages_v_blocks_jobs_list_section_motion";
  DROP TYPE "payload"."enum__pages_v_blocks_downloads_list_header_layout";
  DROP TYPE "payload"."enum__pages_v_blocks_downloads_list_header_cta_type";
  DROP TYPE "payload"."enum__pages_v_blocks_downloads_list_header_cta_style";
  DROP TYPE "payload"."enum__pages_v_blocks_downloads_list_type";
  DROP TYPE "payload"."enum__pages_v_blocks_downloads_list_section_theme";
  DROP TYPE "payload"."enum__pages_v_blocks_downloads_list_section_spacing_top";
  DROP TYPE "payload"."enum__pages_v_blocks_downloads_list_section_spacing_bottom";
  DROP TYPE "payload"."enum__pages_v_blocks_downloads_list_section_snap";
  DROP TYPE "payload"."enum__pages_v_blocks_downloads_list_section_hide_on";
  DROP TYPE "payload"."enum__pages_v_blocks_downloads_list_section_motion";
  DROP TYPE "payload"."enum__pages_v_blocks_cta_band_ctas_cta_type";
  DROP TYPE "payload"."enum__pages_v_blocks_cta_band_ctas_cta_style";
  DROP TYPE "payload"."enum__pages_v_blocks_cta_band_section_theme";
  DROP TYPE "payload"."enum__pages_v_blocks_cta_band_section_spacing_top";
  DROP TYPE "payload"."enum__pages_v_blocks_cta_band_section_spacing_bottom";
  DROP TYPE "payload"."enum__pages_v_blocks_cta_band_section_snap";
  DROP TYPE "payload"."enum__pages_v_blocks_cta_band_section_hide_on";
  DROP TYPE "payload"."enum__pages_v_blocks_cta_band_section_motion";
  DROP TYPE "payload"."enum__pages_v_blocks_enquiry_band_section_theme";
  DROP TYPE "payload"."enum__pages_v_blocks_enquiry_band_section_spacing_top";
  DROP TYPE "payload"."enum__pages_v_blocks_enquiry_band_section_spacing_bottom";
  DROP TYPE "payload"."enum__pages_v_blocks_enquiry_band_section_snap";
  DROP TYPE "payload"."enum__pages_v_blocks_enquiry_band_section_hide_on";
  DROP TYPE "payload"."enum__pages_v_blocks_enquiry_band_section_motion";
  DROP TYPE "payload"."enum__pages_v_blocks_contact_block_section_theme";
  DROP TYPE "payload"."enum__pages_v_blocks_contact_block_section_spacing_top";
  DROP TYPE "payload"."enum__pages_v_blocks_contact_block_section_spacing_bottom";
  DROP TYPE "payload"."enum__pages_v_blocks_contact_block_section_snap";
  DROP TYPE "payload"."enum__pages_v_blocks_contact_block_section_hide_on";
  DROP TYPE "payload"."enum__pages_v_blocks_contact_block_section_motion";
  DROP TYPE "payload"."enum__pages_v_blocks_careers_band_header_layout";
  DROP TYPE "payload"."enum__pages_v_blocks_careers_band_header_cta_type";
  DROP TYPE "payload"."enum__pages_v_blocks_careers_band_header_cta_style";
  DROP TYPE "payload"."enum__pages_v_blocks_careers_band_section_theme";
  DROP TYPE "payload"."enum__pages_v_blocks_careers_band_section_spacing_top";
  DROP TYPE "payload"."enum__pages_v_blocks_careers_band_section_spacing_bottom";
  DROP TYPE "payload"."enum__pages_v_blocks_careers_band_section_snap";
  DROP TYPE "payload"."enum__pages_v_blocks_careers_band_section_hide_on";
  DROP TYPE "payload"."enum__pages_v_blocks_careers_band_section_motion";
  DROP TYPE "payload"."enum__pages_v_blocks_careers_apply_section_theme";
  DROP TYPE "payload"."enum__pages_v_blocks_careers_apply_section_spacing_top";
  DROP TYPE "payload"."enum__pages_v_blocks_careers_apply_section_spacing_bottom";
  DROP TYPE "payload"."enum__pages_v_blocks_careers_apply_section_snap";
  DROP TYPE "payload"."enum__pages_v_blocks_careers_apply_section_hide_on";
  DROP TYPE "payload"."enum__pages_v_blocks_careers_apply_section_motion";
  DROP TYPE "payload"."enum__pages_v_version_review_status";
  DROP TYPE "payload"."enum__pages_v_version_status";
  DROP TYPE "payload"."enum__pages_v_published_locale";
  DROP TYPE "payload"."enum_in_cta_cta_type";
  DROP TYPE "payload"."enum_in_cta_cta_style";
  DROP TYPE "payload"."enum_insights_type";
  DROP TYPE "payload"."enum_insights_review_status";
  DROP TYPE "payload"."enum_insights_status";
  DROP TYPE "payload"."enum__in_cta_v_cta_type";
  DROP TYPE "payload"."enum__in_cta_v_cta_style";
  DROP TYPE "payload"."enum__insights_v_version_type";
  DROP TYPE "payload"."enum__insights_v_version_review_status";
  DROP TYPE "payload"."enum__insights_v_version_status";
  DROP TYPE "payload"."enum__insights_v_published_locale";
  DROP TYPE "payload"."enum_projects_review_status";
  DROP TYPE "payload"."enum_projects_status";
  DROP TYPE "payload"."enum__projects_v_version_review_status";
  DROP TYPE "payload"."enum__projects_v_version_status";
  DROP TYPE "payload"."enum__projects_v_published_locale";
  DROP TYPE "payload"."enum_downloads_type";
  DROP TYPE "payload"."enum_downloads_review_status";
  DROP TYPE "payload"."enum_downloads_status";
  DROP TYPE "payload"."enum__downloads_v_version_type";
  DROP TYPE "payload"."enum__downloads_v_version_review_status";
  DROP TYPE "payload"."enum__downloads_v_version_status";
  DROP TYPE "payload"."enum__downloads_v_published_locale";
  DROP TYPE "payload"."enum_divisions_pattern";
  DROP TYPE "payload"."enum_divisions_review_status";
  DROP TYPE "payload"."enum_divisions_status";
  DROP TYPE "payload"."enum__divisions_v_version_pattern";
  DROP TYPE "payload"."enum__divisions_v_version_review_status";
  DROP TYPE "payload"."enum__divisions_v_version_status";
  DROP TYPE "payload"."enum__divisions_v_published_locale";
  DROP TYPE "payload"."enum_stats_group";
  DROP TYPE "payload"."enum_stats_review_status";
  DROP TYPE "payload"."enum_stats_status";
  DROP TYPE "payload"."enum__stats_v_version_group";
  DROP TYPE "payload"."enum__stats_v_version_review_status";
  DROP TYPE "payload"."enum__stats_v_version_status";
  DROP TYPE "payload"."enum__stats_v_published_locale";
  DROP TYPE "payload"."enum_people_review_status";
  DROP TYPE "payload"."enum_people_status";
  DROP TYPE "payload"."enum__people_v_version_review_status";
  DROP TYPE "payload"."enum__people_v_version_status";
  DROP TYPE "payload"."enum__people_v_published_locale";
  DROP TYPE "payload"."enum_milestones_review_status";
  DROP TYPE "payload"."enum_milestones_status";
  DROP TYPE "payload"."enum__milestones_v_version_review_status";
  DROP TYPE "payload"."enum__milestones_v_version_status";
  DROP TYPE "payload"."enum__milestones_v_published_locale";
  DROP TYPE "payload"."enum_sectors_review_status";
  DROP TYPE "payload"."enum_sectors_status";
  DROP TYPE "payload"."enum__sectors_v_version_review_status";
  DROP TYPE "payload"."enum__sectors_v_version_status";
  DROP TYPE "payload"."enum__sectors_v_published_locale";
  DROP TYPE "payload"."enum_clients_review_status";
  DROP TYPE "payload"."enum_clients_status";
  DROP TYPE "payload"."enum__clients_v_version_review_status";
  DROP TYPE "payload"."enum__clients_v_version_status";
  DROP TYPE "payload"."enum__clients_v_published_locale";
  DROP TYPE "payload"."enum_jobs_type";
  DROP TYPE "payload"."enum_jobs_status";
  DROP TYPE "payload"."enum_applications_locale";
  DROP TYPE "payload"."enum_applications_status";
  DROP TYPE "payload"."enum_leads_status";
  DROP TYPE "payload"."enum_leads_locale";
  DROP TYPE "payload"."enum_users_roles";
  DROP TYPE "payload"."enum_audit_logs_action";
  DROP TYPE "payload"."enum_webhooks_events";
  DROP TYPE "payload"."enum_redirects_to_type";
  DROP TYPE "payload"."enum_forms_confirmation_type";
  DROP TYPE "payload"."enum_payload_jobs_log_task_slug";
  DROP TYPE "payload"."enum_payload_jobs_log_state";
  DROP TYPE "payload"."enum_payload_jobs_task_slug";
  DROP TYPE "payload"."enum_payload_folders_folder_type";
  DROP TYPE "payload"."enum_header_items_children_link_type";
  DROP TYPE "payload"."enum_header_items_kind";
  DROP TYPE "payload"."enum_header_items_link_type";
  DROP TYPE "payload"."enum_header_cta_type";
  DROP TYPE "payload"."enum_header_review_status";
  DROP TYPE "payload"."enum_header_status";
  DROP TYPE "payload"."enum__header_v_version_items_children_link_type";
  DROP TYPE "payload"."enum__header_v_version_items_kind";
  DROP TYPE "payload"."enum__header_v_version_items_link_type";
  DROP TYPE "payload"."enum__header_v_version_cta_type";
  DROP TYPE "payload"."enum__header_v_version_review_status";
  DROP TYPE "payload"."enum__header_v_version_status";
  DROP TYPE "payload"."enum__header_v_published_locale";
  DROP TYPE "payload"."enum_footer_columns_links_link_type";
  DROP TYPE "payload"."enum_footer_legal_link_type";
  DROP TYPE "payload"."enum_footer_review_status";
  DROP TYPE "payload"."enum_footer_status";
  DROP TYPE "payload"."enum__footer_v_version_columns_links_link_type";
  DROP TYPE "payload"."enum__footer_v_version_legal_link_type";
  DROP TYPE "payload"."enum__footer_v_version_review_status";
  DROP TYPE "payload"."enum__footer_v_version_status";
  DROP TYPE "payload"."enum__footer_v_published_locale";
  DROP TYPE "payload"."enum_site_settings_motion_disabled";
  DROP TYPE "payload"."enum_site_settings_motion_tier";
  DROP TYPE "payload"."enum_ui_strings_review_status";
  DROP TYPE "payload"."enum_ui_strings_status";
  DROP TYPE "payload"."enum__ui_strings_v_version_review_status";
  DROP TYPE "payload"."enum__ui_strings_v_version_status";
  DROP TYPE "payload"."enum__ui_strings_v_published_locale";
  DROP TYPE "payload"."enum_module_strings_review_status";
  DROP TYPE "payload"."enum_module_strings_status";
  DROP TYPE "payload"."enum__module_strings_v_version_review_status";
  DROP TYPE "payload"."enum__module_strings_v_version_status";
  DROP TYPE "payload"."enum__module_strings_v_published_locale";
  DROP TYPE "payload"."enum_announcement_bar_link_type";
  DROP TYPE "payload"."enum_announcement_bar_theme";
  DROP TYPE "payload"."enum_announcement_bar_review_status";
  DROP TYPE "payload"."enum_announcement_bar_status";
  DROP TYPE "payload"."enum__announcement_bar_v_version_link_type";
  DROP TYPE "payload"."enum__announcement_bar_v_version_theme";
  DROP TYPE "payload"."enum__announcement_bar_v_version_review_status";
  DROP TYPE "payload"."enum__announcement_bar_v_version_status";
  DROP TYPE "payload"."enum__announcement_bar_v_published_locale";
  DROP TYPE "payload"."enum_cookie_consent_categories_key";
  DROP TYPE "payload"."enum_cookie_consent_policy_type";
  DROP TYPE "payload"."enum_cookie_consent_review_status";
  DROP TYPE "payload"."enum_cookie_consent_status";
  DROP TYPE "payload"."enum__cookie_consent_v_version_categories_key";
  DROP TYPE "payload"."enum__cookie_consent_v_version_policy_type";
  DROP TYPE "payload"."enum__cookie_consent_v_version_review_status";
  DROP TYPE "payload"."enum__cookie_consent_v_version_status";
  DROP TYPE "payload"."enum__cookie_consent_v_published_locale";`)
}
