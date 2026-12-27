-- ==============================================================================
-- SAANJH Matrimony — Centralized Lookup Master Seed Script
-- Migration: 202612260010_seed_centralized_lookups.sql
--
-- Populates all 42 Excel workbook lookup categories + 8 discovered missing
-- SAANJH application lookup categories (50 total) with authoritative datasets.
-- Safe, repeatable (ON CONFLICT DO UPDATE), transaction-controlled.
-- ==============================================================================

BEGIN;

-- 1. Upsert Lookup Categories (Pass 1: insert without parent FK)
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('profile_creator', 'Profile Creator', 'Who created or manages the member profile.', 'single_select', NULL, FALSE, TRUE, 'Excel Workbook #1 (Profile creator)', 1, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('creator_relationship', 'Creator / Family Manager Relationship', 'Relationship of a creator or family manager to the adult profile owner.', 'single_select', NULL, FALSE, TRUE, 'Excel Workbook #2 (Creator relationship)', 2, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('gender', 'Gender', 'Inclusive configurable gender options for member profiles.', 'admin_managed', NULL, FALSE, TRUE, 'Excel Workbook #3 (Gender)', 3, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('marital_status', 'Marital Status', 'Current marital status of the member.', 'single_select', NULL, FALSE, TRUE, 'Excel Workbook #4 (Marital status)', 4, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('religion', 'Religion', 'Optional religious identity or faith preference.', 'single_select', NULL, FALSE, TRUE, 'Excel Workbook #5 (Religion)', 5, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('community_denomination', 'Community / Denomination', 'Admin-managed regional community or denomination (child of Religion).', 'dependent', NULL, FALSE, TRUE, 'Excel Workbook #6 (Community / denomination)', 6, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('caste_subcaste', 'Caste / Sub-caste', 'Optional admin-managed sub-community or sub-caste (child of Community).', 'dependent', NULL, FALSE, TRUE, 'Excel Workbook #7 (Caste / sub-caste)', 7, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('mother_tongue', 'Mother Tongue / Languages', 'ISO-639 coded Indian and global languages spoken by members.', 'single_select', NULL, FALSE, TRUE, 'Excel Workbook #8 (Mother tongue / languages) + ISO 639', 8, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('country', 'Country', 'Complete ISO 3166-1 country reference list.', 'reference_data', NULL, FALSE, FALSE, 'Excel Workbook #9 (Country) + ISO 3166-1', 9, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('state_province', 'State / Province', 'Administrative states, union territories, and provinces (child of Country).', 'dependent', NULL, FALSE, TRUE, 'Excel Workbook #10 (State / province) + ISO 3166-2', 10, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('city_town', 'City / Town', 'Cities and towns dependent on State / Province (with manual Other entry).', 'dependent', NULL, FALSE, TRUE, 'Excel Workbook #11 (City / town) + Indian Census / UN-LOCODE', 11, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('citizenship', 'Citizenship', 'Country citizenship reference plus Stateless and Prefer not to say.', 'reference_data', NULL, FALSE, FALSE, 'Excel Workbook #12 (Citizenship) + ISO 3166-1', 12, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('residency_status', 'Residency Status', 'Immigration or residency classification where applicable.', 'single_select', NULL, FALSE, TRUE, 'Excel Workbook #13 (Residency status)', 13, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('education_level', 'Education Level', 'Highest formal education level attained.', 'single_select', NULL, FALSE, TRUE, 'Excel Workbook #14 (Education level)', 14, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('education_stream', 'Education Stream', 'Academic discipline or stream (child of Education Level).', 'dependent', NULL, FALSE, TRUE, 'Excel Workbook #15 (Education stream)', 15, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('degree_qualification', 'Degree / Qualification', 'Specific degree or qualification (child of Education Stream).', 'dependent', NULL, FALSE, TRUE, 'Excel Workbook #16 (Degree / qualification)', 16, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('employment_status', 'Employment Status', 'Inclusive current working or life-stage status.', 'single_select', NULL, FALSE, TRUE, 'Excel Workbook #17 (Employment status)', 17, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('employment_sector', 'Employment Sector', 'Organizational sector (Government, Private, NGO, Family business, etc.).', 'single_select', NULL, FALSE, TRUE, 'Excel Workbook #18 (Employment sector)', 18, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('industry', 'Industry', 'Admin-managed economic industry classification.', 'admin_managed', NULL, FALSE, TRUE, 'Excel Workbook #19 (Industry)', 19, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('occupation', 'Occupation / Profession Category', 'Admin-managed occupation taxonomy used for profession categories.', 'admin_managed', NULL, FALSE, TRUE, 'Excel Workbook #20 (Occupation)', 20, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('annual_income_inr', 'Annual Income Range (INR)', 'Configurable INR annual income bands for private vault.', 'admin_managed', NULL, FALSE, TRUE, 'Excel Workbook #21 (Annual income range INR)', 21, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('family_type', 'Family Type', 'Household structure (Nuclear, Joint, Extended, etc.).', 'single_select', NULL, FALSE, TRUE, 'Excel Workbook #22 (Family type)', 22, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('family_values', 'Family Values', 'Self-described family outlook (Traditional, Moderate, Liberal, etc.).', 'single_select', NULL, FALSE, TRUE, 'Excel Workbook #23 (Family values)', 23, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('parent_status', 'Parent Status', 'Parent employment or status classification.', 'single_select', NULL, FALSE, TRUE, 'Excel Workbook #24 (Parent status)', 24, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('food_preference', 'Food Preference', 'Dietary preference options.', 'single_select', NULL, FALSE, TRUE, 'Excel Workbook #25 (Food preference)', 25, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('smoking_habit', 'Smoking Habit', 'Non-judgemental smoking frequency classification.', 'single_select', NULL, FALSE, FALSE, 'Excel Workbook #26 (Smoking habit)', 26, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('drinking_habit', 'Drinking Habit', 'Non-judgemental alcohol consumption classification.', 'single_select', NULL, FALSE, FALSE, 'Excel Workbook #27 (Drinking habit)', 27, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('fitness_exercise', 'Fitness / Exercise', 'Optional exercise frequency options.', 'single_select', NULL, FALSE, FALSE, 'Excel Workbook #28 (Fitness / exercise)', 28, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('hobbies_interests', 'Hobbies / Interests', 'Multi-select personal hobbies and interests.', 'multi_select', NULL, FALSE, TRUE, 'Excel Workbook #29 (Hobbies / interests)', 29, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('pets_preference', 'Pets Preference', 'Optional comfort and preference regarding pets.', 'single_select', NULL, FALSE, FALSE, 'Excel Workbook #30 (Pets preference)', 30, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('travel_preference', 'Travel Preference', 'Optional travel lifestyle preference.', 'single_select', NULL, FALSE, FALSE, 'Excel Workbook #31 (Travel preference)', 31, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('personality', 'Personality', 'Optional self-described social personality prompt.', 'single_select', NULL, FALSE, TRUE, 'Excel Workbook #32 (Personality)', 32, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('manglik_status', 'Manglik Status', 'Optional astrology Manglik classification.', 'single_select', NULL, FALSE, FALSE, 'Excel Workbook #33 (Manglik status)', 33, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('rashi', 'Rashi (Vedic Moon Sign)', 'Standard 12 Vedic Rashis plus Don''t know.', 'single_select', NULL, FALSE, FALSE, 'Excel Workbook #34 (Rashi)', 34, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('nakshatra', 'Nakshatra (Vedic Lunar Mansion)', 'Standard 27 Vedic Nakshatras plus Don''t know.', 'single_select', NULL, FALSE, FALSE, 'Excel Workbook #35 (Nakshatra)', 35, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('preference_wildcard', 'Preference Wildcard', 'Explicit wildcard options for partner preferences (distinct from blank).', 'single_select', NULL, FALSE, FALSE, 'Excel Workbook #36 (Preference wildcard)', 36, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('photo_visibility', 'Photo Visibility', 'Privacy-protective photo visibility settings (aligned with SAANJH photo vault).', 'system_status', NULL, TRUE, FALSE, 'Excel Workbook #37 (Photo visibility) + SAANJH privacy model', 37, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('profile_visibility', 'Profile Visibility', 'Profile discoverability visibility options.', 'system_status', NULL, TRUE, FALSE, 'Excel Workbook #38 (Profile visibility)', 38, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('verification_status', 'Verification Status', 'System-controlled channel/account verification lifecycle statuses.', 'system_status', NULL, TRUE, FALSE, 'Excel Workbook #39 (Verification status)', 39, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('profile_status', 'Profile Status', 'System-controlled profile lifecycle statuses.', 'system_status', NULL, TRUE, FALSE, 'Excel Workbook #40 (Profile status) + SAANJH lifecycle', 40, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('subscription_plan', 'Subscription Plan', 'Admin-managed commercial membership tier labels.', 'admin_managed', NULL, FALSE, TRUE, 'Excel Workbook #41 (Subscription plan) + public.plans', 41, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('currency', 'Currency', 'ISO 4217 currency reference codes.', 'reference_data', NULL, FALSE, TRUE, 'Excel Workbook #42 (Currency) + ISO 4217', 42, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('height_cm', 'Height (cm & ft/in)', 'Standard metric centimetre & imperial feet/inches ladder for existing height_cm / height_min_cm / height_max_cm fields.', 'reference_data', NULL, FALSE, FALSE, 'SAANJH Audit Missing Lookup #1 (ISO metric + ft/in conversion)', 43, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('seeking', 'Seeking / Looking For', 'Standardized partner-seeking options for existing profiles.seeking field.', 'admin_managed', NULL, FALSE, TRUE, 'SAANJH Audit Missing Lookup #2 (profiles.seeking)', 44, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('children_preference', 'Children Preference', 'Standardized options for existing profile_preferences.children_preference field.', 'single_select', NULL, FALSE, FALSE, 'SAANJH Audit Missing Lookup #3 (profile_preferences.children_preference)', 45, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('report_category', 'Safety Report Category', 'Safety moderation categories for existing reports.category field.', 'static_enum', NULL, TRUE, TRUE, 'SAANJH Audit Missing Lookup #4 (reports.category)', 46, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('block_reason', 'Block Reason Category', 'Reason categories for existing blocks.reason_category field.', 'static_enum', NULL, TRUE, TRUE, 'SAANJH Audit Missing Lookup #5 (blocks.reason_category)', 47, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('support_ticket_category', 'Support Ticket Category', 'Support desk categories for existing support_tickets.category field.', 'admin_managed', NULL, FALSE, FALSE, 'SAANJH Audit Missing Lookup #6 (support_tickets.category)', 48, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('contact_topic', 'Contact Enquiry Topic', 'Pre-filled enquiry topics for existing ContactComposer dropdown.', 'admin_managed', NULL, FALSE, FALSE, 'SAANJH Audit Missing Lookup #7 (ContactComposer topic)', 49, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;
INSERT INTO public.lookup_categories (category_code, category_name, description, lookup_type, parent_category_code, is_system, allow_custom_other, source_reference, display_order, is_active)
VALUES ('preferred_language', 'Preferred Interface Language', 'ISO 639-1 interface language codes for existing user_accounts.preferred_language column.', 'reference_data', NULL, FALSE, FALSE, 'SAANJH Audit Missing Lookup #8 (user_accounts.preferred_language + ISO 639-1)', 50, TRUE)
ON CONFLICT (category_code) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description, lookup_type = EXCLUDED.lookup_type, is_system = EXCLUDED.is_system, allow_custom_other = EXCLUDED.allow_custom_other, source_reference = EXCLUDED.source_reference, display_order = EXCLUDED.display_order;

-- 2. Link Category-Level Parent Hierarchy
UPDATE public.lookup_categories SET parent_category_code = 'religion' WHERE category_code = 'community_denomination';
UPDATE public.lookup_categories SET parent_category_code = 'community_denomination' WHERE category_code = 'caste_subcaste';
UPDATE public.lookup_categories SET parent_category_code = 'country' WHERE category_code = 'state_province';
UPDATE public.lookup_categories SET parent_category_code = 'state_province' WHERE category_code = 'city_town';
UPDATE public.lookup_categories SET parent_category_code = 'education_level' WHERE category_code = 'education_stream';
UPDATE public.lookup_categories SET parent_category_code = 'education_stream' WHERE category_code = 'degree_qualification';

-- 3. Upsert Root Lookup Values (677 entries)
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'profile_creator', 'self', 'Self', NULL, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'profile_creator'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'profile_creator', 'father', 'Father', NULL, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'profile_creator'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'profile_creator', 'mother', 'Mother', NULL, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'profile_creator'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'profile_creator', 'son', 'Son', NULL, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'profile_creator'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'profile_creator', 'daughter', 'Daughter', NULL, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'profile_creator'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'profile_creator', 'brother', 'Brother', NULL, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'profile_creator'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'profile_creator', 'sister', 'Sister', NULL, 7, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'profile_creator'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'profile_creator', 'spouse_partner', 'Spouse/partner', NULL, 8, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'profile_creator'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'profile_creator', 'relative', 'Relative', NULL, 9, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'profile_creator'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'profile_creator', 'friend', 'Friend', NULL, 10, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'profile_creator'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'profile_creator', 'guardian', 'Guardian', NULL, 11, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'profile_creator'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'profile_creator', 'other', 'Other', NULL, 12, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'profile_creator'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'creator_relationship', 'father', 'Father', NULL, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'creator_relationship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'creator_relationship', 'mother', 'Mother', NULL, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'creator_relationship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'creator_relationship', 'son', 'Son', NULL, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'creator_relationship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'creator_relationship', 'daughter', 'Daughter', NULL, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'creator_relationship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'creator_relationship', 'brother', 'Brother', NULL, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'creator_relationship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'creator_relationship', 'sister', 'Sister', NULL, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'creator_relationship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'creator_relationship', 'grandparent', 'Grandparent', NULL, 7, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'creator_relationship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'creator_relationship', 'uncle_aunt', 'Uncle/Aunt', NULL, 8, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'creator_relationship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'creator_relationship', 'cousin', 'Cousin', NULL, 9, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'creator_relationship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'creator_relationship', 'guardian', 'Guardian', NULL, 10, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'creator_relationship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'creator_relationship', 'relative', 'Relative', NULL, 11, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'creator_relationship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'creator_relationship', 'friend', 'Friend', NULL, 12, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'creator_relationship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'creator_relationship', 'other', 'Other', NULL, 13, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'creator_relationship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'gender', 'woman', 'Woman', NULL, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'gender'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'gender', 'man', 'Man', NULL, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'gender'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'gender', 'non_binary', 'Non-binary', NULL, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'gender'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'gender', 'prefer_to_self_describe', 'Prefer to self-describe', NULL, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'gender'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'gender', 'prefer_not_to_say', 'Prefer not to say', NULL, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'gender'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'marital_status', 'never_married', 'Never married', NULL, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'marital_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'marital_status', 'divorced', 'Divorced', NULL, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'marital_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'marital_status', 'widowed', 'Widowed', NULL, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'marital_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'marital_status', 'separated', 'Separated', NULL, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'marital_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'marital_status', 'awaiting_divorce', 'Awaiting divorce', NULL, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'marital_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'marital_status', 'other', 'Other', NULL, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'marital_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'marital_status', 'prefer_not_to_say', 'Prefer not to say', NULL, 7, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'marital_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'religion', 'hindu', 'Hindu', NULL, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'religion'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'religion', 'muslim', 'Muslim', NULL, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'religion'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'religion', 'christian', 'Christian', NULL, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'religion'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'religion', 'sikh', 'Sikh', NULL, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'religion'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'religion', 'jain', 'Jain', NULL, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'religion'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'religion', 'buddhist', 'Buddhist', NULL, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'religion'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'religion', 'jewish', 'Jewish', NULL, 7, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'religion'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'religion', 'other', 'Other', NULL, 8, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'religion'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'religion', 'no_religion', 'No religion', NULL, 9, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'religion'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'religion', 'prefer_not_to_say', 'Prefer not to say', NULL, 10, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'religion'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'community_denomination', 'community_other_global', 'Other', NULL, 900, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'community_denomination', 'community_not_specified', 'Not specified', NULL, 901, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'community_denomination', 'community_prefer_not_to_say', 'Prefer not to say', NULL, 902, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'caste_subcaste', 'no_bar', 'No bar', NULL, 900, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'caste_subcaste'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'caste_subcaste', 'not_specified', 'Not specified', NULL, 901, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'caste_subcaste'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'caste_subcaste', 'prefer_not_to_say', 'Prefer not to say', NULL, 902, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'caste_subcaste'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'caste_subcaste', 'other', 'Other', NULL, 903, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'caste_subcaste'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'mother_tongue', 'mr', 'Marathi', NULL, 1, TRUE, FALSE, '{"iso639":"mr"}'::jsonb FROM public.lookup_categories WHERE category_code = 'mother_tongue'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'mother_tongue', 'hi', 'Hindi', NULL, 2, TRUE, FALSE, '{"iso639":"hi"}'::jsonb FROM public.lookup_categories WHERE category_code = 'mother_tongue'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'mother_tongue', 'en', 'English', NULL, 3, TRUE, FALSE, '{"iso639":"en"}'::jsonb FROM public.lookup_categories WHERE category_code = 'mother_tongue'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'mother_tongue', 'gu', 'Gujarati', NULL, 4, TRUE, FALSE, '{"iso639":"gu"}'::jsonb FROM public.lookup_categories WHERE category_code = 'mother_tongue'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'mother_tongue', 'bn', 'Bengali', NULL, 5, TRUE, FALSE, '{"iso639":"bn"}'::jsonb FROM public.lookup_categories WHERE category_code = 'mother_tongue'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'mother_tongue', 'pa', 'Punjabi', NULL, 6, TRUE, FALSE, '{"iso639":"pa"}'::jsonb FROM public.lookup_categories WHERE category_code = 'mother_tongue'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'mother_tongue', 'ta', 'Tamil', NULL, 7, TRUE, FALSE, '{"iso639":"ta"}'::jsonb FROM public.lookup_categories WHERE category_code = 'mother_tongue'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'mother_tongue', 'te', 'Telugu', NULL, 8, TRUE, FALSE, '{"iso639":"te"}'::jsonb FROM public.lookup_categories WHERE category_code = 'mother_tongue'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'mother_tongue', 'kn', 'Kannada', NULL, 9, TRUE, FALSE, '{"iso639":"kn"}'::jsonb FROM public.lookup_categories WHERE category_code = 'mother_tongue'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'mother_tongue', 'ml', 'Malayalam', NULL, 10, TRUE, FALSE, '{"iso639":"ml"}'::jsonb FROM public.lookup_categories WHERE category_code = 'mother_tongue'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'mother_tongue', 'ur', 'Urdu', NULL, 11, TRUE, FALSE, '{"iso639":"ur"}'::jsonb FROM public.lookup_categories WHERE category_code = 'mother_tongue'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'mother_tongue', 'or', 'Odia', NULL, 12, TRUE, FALSE, '{"iso639":"or"}'::jsonb FROM public.lookup_categories WHERE category_code = 'mother_tongue'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'mother_tongue', 'as', 'Assamese', NULL, 13, TRUE, FALSE, '{"iso639":"as"}'::jsonb FROM public.lookup_categories WHERE category_code = 'mother_tongue'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'mother_tongue', 'kok', 'Konkani', NULL, 14, TRUE, FALSE, '{"iso639":"kok"}'::jsonb FROM public.lookup_categories WHERE category_code = 'mother_tongue'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'mother_tongue', 'sa', 'Sanskrit', NULL, 15, TRUE, FALSE, '{"iso639":"sa"}'::jsonb FROM public.lookup_categories WHERE category_code = 'mother_tongue'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'mother_tongue', 'sd', 'Sindhi', NULL, 16, TRUE, FALSE, '{"iso639":"sd"}'::jsonb FROM public.lookup_categories WHERE category_code = 'mother_tongue'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'mother_tongue', 'ks', 'Kashmiri', NULL, 17, TRUE, FALSE, '{"iso639":"ks"}'::jsonb FROM public.lookup_categories WHERE category_code = 'mother_tongue'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'mother_tongue', 'mai', 'Maithili', NULL, 18, TRUE, FALSE, '{"iso639":"mai"}'::jsonb FROM public.lookup_categories WHERE category_code = 'mother_tongue'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'mother_tongue', 'doi', 'Dogri', NULL, 19, TRUE, FALSE, '{"iso639":"doi"}'::jsonb FROM public.lookup_categories WHERE category_code = 'mother_tongue'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'mother_tongue', 'mni', 'Manipuri', NULL, 20, TRUE, FALSE, '{"iso639":"mni"}'::jsonb FROM public.lookup_categories WHERE category_code = 'mother_tongue'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'mother_tongue', 'ne', 'Nepali', NULL, 21, TRUE, FALSE, '{"iso639":"ne"}'::jsonb FROM public.lookup_categories WHERE category_code = 'mother_tongue'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'mother_tongue', 'tcy', 'Tulu', NULL, 22, TRUE, FALSE, '{"iso639":"tcy"}'::jsonb FROM public.lookup_categories WHERE category_code = 'mother_tongue'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'mother_tongue', 'other', 'Other', NULL, 23, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'mother_tongue'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'IN', 'India', NULL, 1, TRUE, FALSE, '{"iso2":"IN"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'US', 'United States', NULL, 2, TRUE, FALSE, '{"iso2":"US"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'GB', 'United Kingdom', NULL, 3, TRUE, FALSE, '{"iso2":"GB"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'CA', 'Canada', NULL, 4, TRUE, FALSE, '{"iso2":"CA"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'AU', 'Australia', NULL, 5, TRUE, FALSE, '{"iso2":"AU"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'AE', 'United Arab Emirates', NULL, 6, TRUE, FALSE, '{"iso2":"AE"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'SG', 'Singapore', NULL, 7, TRUE, FALSE, '{"iso2":"SG"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'DE', 'Germany', NULL, 8, TRUE, FALSE, '{"iso2":"DE"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'NZ', 'New Zealand', NULL, 9, TRUE, FALSE, '{"iso2":"NZ"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'IE', 'Ireland', NULL, 10, TRUE, FALSE, '{"iso2":"IE"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'NL', 'Netherlands', NULL, 11, TRUE, FALSE, '{"iso2":"NL"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'FR', 'France', NULL, 12, TRUE, FALSE, '{"iso2":"FR"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'CH', 'Switzerland', NULL, 13, TRUE, FALSE, '{"iso2":"CH"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'JP', 'Japan', NULL, 14, TRUE, FALSE, '{"iso2":"JP"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'MY', 'Malaysia', NULL, 15, TRUE, FALSE, '{"iso2":"MY"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'QA', 'Qatar', NULL, 16, TRUE, FALSE, '{"iso2":"QA"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'SA', 'Saudi Arabia', NULL, 17, TRUE, FALSE, '{"iso2":"SA"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'OM', 'Oman', NULL, 18, TRUE, FALSE, '{"iso2":"OM"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'KW', 'Kuwait', NULL, 19, TRUE, FALSE, '{"iso2":"KW"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'BH', 'Bahrain', NULL, 20, TRUE, FALSE, '{"iso2":"BH"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'AF', 'Afghanistan', NULL, 21, TRUE, FALSE, '{"iso2":"AF"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'AL', 'Albania', NULL, 22, TRUE, FALSE, '{"iso2":"AL"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'DZ', 'Algeria', NULL, 23, TRUE, FALSE, '{"iso2":"DZ"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'AD', 'Andorra', NULL, 24, TRUE, FALSE, '{"iso2":"AD"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'AO', 'Angola', NULL, 25, TRUE, FALSE, '{"iso2":"AO"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'AG', 'Antigua and Barbuda', NULL, 26, TRUE, FALSE, '{"iso2":"AG"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'AR', 'Argentina', NULL, 27, TRUE, FALSE, '{"iso2":"AR"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'AM', 'Armenia', NULL, 28, TRUE, FALSE, '{"iso2":"AM"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'AT', 'Austria', NULL, 29, TRUE, FALSE, '{"iso2":"AT"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'AZ', 'Azerbaijan', NULL, 30, TRUE, FALSE, '{"iso2":"AZ"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'BS', 'Bahamas', NULL, 31, TRUE, FALSE, '{"iso2":"BS"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'BD', 'Bangladesh', NULL, 32, TRUE, FALSE, '{"iso2":"BD"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'BB', 'Barbados', NULL, 33, TRUE, FALSE, '{"iso2":"BB"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'BY', 'Belarus', NULL, 34, TRUE, FALSE, '{"iso2":"BY"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'BE', 'Belgium', NULL, 35, TRUE, FALSE, '{"iso2":"BE"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'BZ', 'Belize', NULL, 36, TRUE, FALSE, '{"iso2":"BZ"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'BJ', 'Benin', NULL, 37, TRUE, FALSE, '{"iso2":"BJ"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'BT', 'Bhutan', NULL, 38, TRUE, FALSE, '{"iso2":"BT"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'BO', 'Bolivia', NULL, 39, TRUE, FALSE, '{"iso2":"BO"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'BA', 'Bosnia and Herzegovina', NULL, 40, TRUE, FALSE, '{"iso2":"BA"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'BW', 'Botswana', NULL, 41, TRUE, FALSE, '{"iso2":"BW"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'BR', 'Brazil', NULL, 42, TRUE, FALSE, '{"iso2":"BR"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'BN', 'Brunei', NULL, 43, TRUE, FALSE, '{"iso2":"BN"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'BG', 'Bulgaria', NULL, 44, TRUE, FALSE, '{"iso2":"BG"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'BF', 'Burkina Faso', NULL, 45, TRUE, FALSE, '{"iso2":"BF"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'BI', 'Burundi', NULL, 46, TRUE, FALSE, '{"iso2":"BI"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'CV', 'Cabo Verde', NULL, 47, TRUE, FALSE, '{"iso2":"CV"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'KH', 'Cambodia', NULL, 48, TRUE, FALSE, '{"iso2":"KH"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'CM', 'Cameroon', NULL, 49, TRUE, FALSE, '{"iso2":"CM"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'CF', 'Central African Republic', NULL, 50, TRUE, FALSE, '{"iso2":"CF"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'TD', 'Chad', NULL, 51, TRUE, FALSE, '{"iso2":"TD"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'CL', 'Chile', NULL, 52, TRUE, FALSE, '{"iso2":"CL"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'CN', 'China', NULL, 53, TRUE, FALSE, '{"iso2":"CN"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'CO', 'Colombia', NULL, 54, TRUE, FALSE, '{"iso2":"CO"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'KM', 'Comoros', NULL, 55, TRUE, FALSE, '{"iso2":"KM"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'CG', 'Congo', NULL, 56, TRUE, FALSE, '{"iso2":"CG"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'CD', 'Congo (Democratic Republic)', NULL, 57, TRUE, FALSE, '{"iso2":"CD"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'CR', 'Costa Rica', NULL, 58, TRUE, FALSE, '{"iso2":"CR"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'CI', 'Côte d''Ivoire', NULL, 59, TRUE, FALSE, '{"iso2":"CI"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'HR', 'Croatia', NULL, 60, TRUE, FALSE, '{"iso2":"HR"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'CU', 'Cuba', NULL, 61, TRUE, FALSE, '{"iso2":"CU"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'CY', 'Cyprus', NULL, 62, TRUE, FALSE, '{"iso2":"CY"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'CZ', 'Czechia', NULL, 63, TRUE, FALSE, '{"iso2":"CZ"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'DK', 'Denmark', NULL, 64, TRUE, FALSE, '{"iso2":"DK"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'DJ', 'Djibouti', NULL, 65, TRUE, FALSE, '{"iso2":"DJ"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'DM', 'Dominica', NULL, 66, TRUE, FALSE, '{"iso2":"DM"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'DO', 'Dominican Republic', NULL, 67, TRUE, FALSE, '{"iso2":"DO"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'EC', 'Ecuador', NULL, 68, TRUE, FALSE, '{"iso2":"EC"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'EG', 'Egypt', NULL, 69, TRUE, FALSE, '{"iso2":"EG"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'SV', 'El Salvador', NULL, 70, TRUE, FALSE, '{"iso2":"SV"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'GQ', 'Equatorial Guinea', NULL, 71, TRUE, FALSE, '{"iso2":"GQ"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'ER', 'Eritrea', NULL, 72, TRUE, FALSE, '{"iso2":"ER"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'EE', 'Estonia', NULL, 73, TRUE, FALSE, '{"iso2":"EE"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'SZ', 'Eswatini', NULL, 74, TRUE, FALSE, '{"iso2":"SZ"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'ET', 'Ethiopia', NULL, 75, TRUE, FALSE, '{"iso2":"ET"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'FJ', 'Fiji', NULL, 76, TRUE, FALSE, '{"iso2":"FJ"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'FI', 'Finland', NULL, 77, TRUE, FALSE, '{"iso2":"FI"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'GA', 'Gabon', NULL, 78, TRUE, FALSE, '{"iso2":"GA"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'GM', 'Gambia', NULL, 79, TRUE, FALSE, '{"iso2":"GM"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'GE', 'Georgia', NULL, 80, TRUE, FALSE, '{"iso2":"GE"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'GH', 'Ghana', NULL, 81, TRUE, FALSE, '{"iso2":"GH"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'GR', 'Greece', NULL, 82, TRUE, FALSE, '{"iso2":"GR"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'GD', 'Grenada', NULL, 83, TRUE, FALSE, '{"iso2":"GD"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'GT', 'Guatemala', NULL, 84, TRUE, FALSE, '{"iso2":"GT"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'GN', 'Guinea', NULL, 85, TRUE, FALSE, '{"iso2":"GN"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'GW', 'Guinea-Bissau', NULL, 86, TRUE, FALSE, '{"iso2":"GW"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'GY', 'Guyana', NULL, 87, TRUE, FALSE, '{"iso2":"GY"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'HT', 'Haiti', NULL, 88, TRUE, FALSE, '{"iso2":"HT"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'HN', 'Honduras', NULL, 89, TRUE, FALSE, '{"iso2":"HN"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'HU', 'Hungary', NULL, 90, TRUE, FALSE, '{"iso2":"HU"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'IS', 'Iceland', NULL, 91, TRUE, FALSE, '{"iso2":"IS"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'ID', 'Indonesia', NULL, 92, TRUE, FALSE, '{"iso2":"ID"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'IR', 'Iran', NULL, 93, TRUE, FALSE, '{"iso2":"IR"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'IQ', 'Iraq', NULL, 94, TRUE, FALSE, '{"iso2":"IQ"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'IL', 'Israel', NULL, 95, TRUE, FALSE, '{"iso2":"IL"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'IT', 'Italy', NULL, 96, TRUE, FALSE, '{"iso2":"IT"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'JM', 'Jamaica', NULL, 97, TRUE, FALSE, '{"iso2":"JM"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'JO', 'Jordan', NULL, 98, TRUE, FALSE, '{"iso2":"JO"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'KZ', 'Kazakhstan', NULL, 99, TRUE, FALSE, '{"iso2":"KZ"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'KE', 'Kenya', NULL, 100, TRUE, FALSE, '{"iso2":"KE"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'KI', 'Kiribati', NULL, 101, TRUE, FALSE, '{"iso2":"KI"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'KP', 'Korea (North)', NULL, 102, TRUE, FALSE, '{"iso2":"KP"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'KR', 'Korea (South)', NULL, 103, TRUE, FALSE, '{"iso2":"KR"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'KG', 'Kyrgyzstan', NULL, 104, TRUE, FALSE, '{"iso2":"KG"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'LA', 'Laos', NULL, 105, TRUE, FALSE, '{"iso2":"LA"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'LV', 'Latvia', NULL, 106, TRUE, FALSE, '{"iso2":"LV"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'LB', 'Lebanon', NULL, 107, TRUE, FALSE, '{"iso2":"LB"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'LS', 'Lesotho', NULL, 108, TRUE, FALSE, '{"iso2":"LS"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'LR', 'Liberia', NULL, 109, TRUE, FALSE, '{"iso2":"LR"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'LY', 'Libya', NULL, 110, TRUE, FALSE, '{"iso2":"LY"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'LI', 'Liechtenstein', NULL, 111, TRUE, FALSE, '{"iso2":"LI"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'LT', 'Lithuania', NULL, 112, TRUE, FALSE, '{"iso2":"LT"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'LU', 'Luxembourg', NULL, 113, TRUE, FALSE, '{"iso2":"LU"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'MG', 'Madagascar', NULL, 114, TRUE, FALSE, '{"iso2":"MG"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'MW', 'Malawi', NULL, 115, TRUE, FALSE, '{"iso2":"MW"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'MV', 'Maldives', NULL, 116, TRUE, FALSE, '{"iso2":"MV"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'ML', 'Mali', NULL, 117, TRUE, FALSE, '{"iso2":"ML"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'MT', 'Malta', NULL, 118, TRUE, FALSE, '{"iso2":"MT"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'MH', 'Marshall Islands', NULL, 119, TRUE, FALSE, '{"iso2":"MH"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'MR', 'Mauritania', NULL, 120, TRUE, FALSE, '{"iso2":"MR"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'MU', 'Mauritius', NULL, 121, TRUE, FALSE, '{"iso2":"MU"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'MX', 'Mexico', NULL, 122, TRUE, FALSE, '{"iso2":"MX"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'FM', 'Micronesia', NULL, 123, TRUE, FALSE, '{"iso2":"FM"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'MD', 'Moldova', NULL, 124, TRUE, FALSE, '{"iso2":"MD"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'MC', 'Monaco', NULL, 125, TRUE, FALSE, '{"iso2":"MC"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'MN', 'Mongolia', NULL, 126, TRUE, FALSE, '{"iso2":"MN"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'ME', 'Montenegro', NULL, 127, TRUE, FALSE, '{"iso2":"ME"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'MA', 'Morocco', NULL, 128, TRUE, FALSE, '{"iso2":"MA"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'MZ', 'Mozambique', NULL, 129, TRUE, FALSE, '{"iso2":"MZ"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'MM', 'Myanmar', NULL, 130, TRUE, FALSE, '{"iso2":"MM"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'NA', 'Namibia', NULL, 131, TRUE, FALSE, '{"iso2":"NA"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'NR', 'Nauru', NULL, 132, TRUE, FALSE, '{"iso2":"NR"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'NP', 'Nepal', NULL, 133, TRUE, FALSE, '{"iso2":"NP"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'NI', 'Nicaragua', NULL, 134, TRUE, FALSE, '{"iso2":"NI"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'NE', 'Niger', NULL, 135, TRUE, FALSE, '{"iso2":"NE"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'NG', 'Nigeria', NULL, 136, TRUE, FALSE, '{"iso2":"NG"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'MK', 'North Macedonia', NULL, 137, TRUE, FALSE, '{"iso2":"MK"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'NO', 'Norway', NULL, 138, TRUE, FALSE, '{"iso2":"NO"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'PK', 'Pakistan', NULL, 139, TRUE, FALSE, '{"iso2":"PK"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'PW', 'Palau', NULL, 140, TRUE, FALSE, '{"iso2":"PW"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'PS', 'Palestine', NULL, 141, TRUE, FALSE, '{"iso2":"PS"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'PA', 'Panama', NULL, 142, TRUE, FALSE, '{"iso2":"PA"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'PG', 'Papua New Guinea', NULL, 143, TRUE, FALSE, '{"iso2":"PG"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'PY', 'Paraguay', NULL, 144, TRUE, FALSE, '{"iso2":"PY"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'PE', 'Peru', NULL, 145, TRUE, FALSE, '{"iso2":"PE"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'PH', 'Philippines', NULL, 146, TRUE, FALSE, '{"iso2":"PH"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'PL', 'Poland', NULL, 147, TRUE, FALSE, '{"iso2":"PL"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'PT', 'Portugal', NULL, 148, TRUE, FALSE, '{"iso2":"PT"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'RO', 'Romania', NULL, 149, TRUE, FALSE, '{"iso2":"RO"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'RU', 'Russia', NULL, 150, TRUE, FALSE, '{"iso2":"RU"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'RW', 'Rwanda', NULL, 151, TRUE, FALSE, '{"iso2":"RW"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'KN', 'Saint Kitts and Nevis', NULL, 152, TRUE, FALSE, '{"iso2":"KN"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'LC', 'Saint Lucia', NULL, 153, TRUE, FALSE, '{"iso2":"LC"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'VC', 'Saint Vincent and the Grenadines', NULL, 154, TRUE, FALSE, '{"iso2":"VC"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'WS', 'Samoa', NULL, 155, TRUE, FALSE, '{"iso2":"WS"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'SM', 'San Marino', NULL, 156, TRUE, FALSE, '{"iso2":"SM"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'ST', 'Sao Tome and Principe', NULL, 157, TRUE, FALSE, '{"iso2":"ST"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'SN', 'Senegal', NULL, 158, TRUE, FALSE, '{"iso2":"SN"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'RS', 'Serbia', NULL, 159, TRUE, FALSE, '{"iso2":"RS"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'SC', 'Seychelles', NULL, 160, TRUE, FALSE, '{"iso2":"SC"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'SL', 'Sierra Leone', NULL, 161, TRUE, FALSE, '{"iso2":"SL"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'SK', 'Slovakia', NULL, 162, TRUE, FALSE, '{"iso2":"SK"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'SI', 'Slovenia', NULL, 163, TRUE, FALSE, '{"iso2":"SI"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'SB', 'Solomon Islands', NULL, 164, TRUE, FALSE, '{"iso2":"SB"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'SO', 'Somalia', NULL, 165, TRUE, FALSE, '{"iso2":"SO"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'ZA', 'South Africa', NULL, 166, TRUE, FALSE, '{"iso2":"ZA"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'SS', 'South Sudan', NULL, 167, TRUE, FALSE, '{"iso2":"SS"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'ES', 'Spain', NULL, 168, TRUE, FALSE, '{"iso2":"ES"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'LK', 'Sri Lanka', NULL, 169, TRUE, FALSE, '{"iso2":"LK"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'SD', 'Sudan', NULL, 170, TRUE, FALSE, '{"iso2":"SD"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'SR', 'Suriname', NULL, 171, TRUE, FALSE, '{"iso2":"SR"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'SE', 'Sweden', NULL, 172, TRUE, FALSE, '{"iso2":"SE"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'SY', 'Syria', NULL, 173, TRUE, FALSE, '{"iso2":"SY"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'TW', 'Taiwan', NULL, 174, TRUE, FALSE, '{"iso2":"TW"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'TJ', 'Tajikistan', NULL, 175, TRUE, FALSE, '{"iso2":"TJ"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'TZ', 'Tanzania', NULL, 176, TRUE, FALSE, '{"iso2":"TZ"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'TH', 'Thailand', NULL, 177, TRUE, FALSE, '{"iso2":"TH"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'TL', 'Timor-Leste', NULL, 178, TRUE, FALSE, '{"iso2":"TL"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'TG', 'Togo', NULL, 179, TRUE, FALSE, '{"iso2":"TG"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'TO', 'Tonga', NULL, 180, TRUE, FALSE, '{"iso2":"TO"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'TT', 'Trinidad and Tobago', NULL, 181, TRUE, FALSE, '{"iso2":"TT"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'TN', 'Tunisia', NULL, 182, TRUE, FALSE, '{"iso2":"TN"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'TR', 'Turkey', NULL, 183, TRUE, FALSE, '{"iso2":"TR"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'TM', 'Turkmenistan', NULL, 184, TRUE, FALSE, '{"iso2":"TM"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'TV', 'Tuvalu', NULL, 185, TRUE, FALSE, '{"iso2":"TV"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'UG', 'Uganda', NULL, 186, TRUE, FALSE, '{"iso2":"UG"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'UA', 'Ukraine', NULL, 187, TRUE, FALSE, '{"iso2":"UA"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'UY', 'Uruguay', NULL, 188, TRUE, FALSE, '{"iso2":"UY"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'UZ', 'Uzbekistan', NULL, 189, TRUE, FALSE, '{"iso2":"UZ"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'VU', 'Vanuatu', NULL, 190, TRUE, FALSE, '{"iso2":"VU"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'VA', 'Vatican City', NULL, 191, TRUE, FALSE, '{"iso2":"VA"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'VE', 'Venezuela', NULL, 192, TRUE, FALSE, '{"iso2":"VE"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'VN', 'Vietnam', NULL, 193, TRUE, FALSE, '{"iso2":"VN"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'YE', 'Yemen', NULL, 194, TRUE, FALSE, '{"iso2":"YE"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'ZM', 'Zambia', NULL, 195, TRUE, FALSE, '{"iso2":"ZM"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'country', 'ZW', 'Zimbabwe', NULL, 196, TRUE, FALSE, '{"iso2":"ZW"}'::jsonb FROM public.lookup_categories WHERE category_code = 'country'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'state_province', 'other', 'Other', NULL, 999, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'city_town', 'other', 'Other', NULL, 999, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'IN', 'India', NULL, 1, TRUE, FALSE, '{"iso2":"IN"}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'US', 'United States', NULL, 2, TRUE, FALSE, '{"iso2":"US"}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'GB', 'United Kingdom', NULL, 3, TRUE, FALSE, '{"iso2":"GB"}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'CA', 'Canada', NULL, 4, TRUE, FALSE, '{"iso2":"CA"}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'AU', 'Australia', NULL, 5, TRUE, FALSE, '{"iso2":"AU"}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'AE', 'United Arab Emirates', NULL, 6, TRUE, FALSE, '{"iso2":"AE"}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'SG', 'Singapore', NULL, 7, TRUE, FALSE, '{"iso2":"SG"}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'DE', 'Germany', NULL, 8, TRUE, FALSE, '{"iso2":"DE"}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'NZ', 'New Zealand', NULL, 9, TRUE, FALSE, '{"iso2":"NZ"}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'IE', 'Ireland', NULL, 10, TRUE, FALSE, '{"iso2":"IE"}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'NL', 'Netherlands', NULL, 11, TRUE, FALSE, '{"iso2":"NL"}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'FR', 'France', NULL, 12, TRUE, FALSE, '{"iso2":"FR"}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'CH', 'Switzerland', NULL, 13, TRUE, FALSE, '{"iso2":"CH"}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'JP', 'Japan', NULL, 14, TRUE, FALSE, '{"iso2":"JP"}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'MY', 'Malaysia', NULL, 15, TRUE, FALSE, '{"iso2":"MY"}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'QA', 'Qatar', NULL, 16, TRUE, FALSE, '{"iso2":"QA"}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'SA', 'Saudi Arabia', NULL, 17, TRUE, FALSE, '{"iso2":"SA"}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'OM', 'Oman', NULL, 18, TRUE, FALSE, '{"iso2":"OM"}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'KW', 'Kuwait', NULL, 19, TRUE, FALSE, '{"iso2":"KW"}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'BH', 'Bahrain', NULL, 20, TRUE, FALSE, '{"iso2":"BH"}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'AF', 'Afghanistan', NULL, 21, TRUE, FALSE, '{"iso2":"AF"}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'AL', 'Albania', NULL, 22, TRUE, FALSE, '{"iso2":"AL"}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'DZ', 'Algeria', NULL, 23, TRUE, FALSE, '{"iso2":"DZ"}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'AD', 'Andorra', NULL, 24, TRUE, FALSE, '{"iso2":"AD"}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'AO', 'Angola', NULL, 25, TRUE, FALSE, '{"iso2":"AO"}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'AG', 'Antigua and Barbuda', NULL, 26, TRUE, FALSE, '{"iso2":"AG"}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'AR', 'Argentina', NULL, 27, TRUE, FALSE, '{"iso2":"AR"}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'AM', 'Armenia', NULL, 28, TRUE, FALSE, '{"iso2":"AM"}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'AT', 'Austria', NULL, 29, TRUE, FALSE, '{"iso2":"AT"}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'AZ', 'Azerbaijan', NULL, 30, TRUE, FALSE, '{"iso2":"AZ"}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'stateless', 'Stateless', NULL, 900, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'other', 'Other', NULL, 901, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'citizenship', 'prefer_not_to_say', 'Prefer not to say', NULL, 902, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'citizenship'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'residency_status', 'citizen', 'Citizen', NULL, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'residency_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'residency_status', 'permanent_resident', 'Permanent resident', NULL, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'residency_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'residency_status', 'work_visa', 'Work visa', NULL, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'residency_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'residency_status', 'student_visa', 'Student visa', NULL, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'residency_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'residency_status', 'temporary_visa', 'Temporary visa', NULL, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'residency_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'residency_status', 'dependent_visa', 'Dependent visa', NULL, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'residency_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'residency_status', 'other', 'Other', NULL, 7, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'residency_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'residency_status', 'prefer_not_to_say', 'Prefer not to say', NULL, 8, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'residency_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'education_level', 'no_formal_education', 'No formal education', NULL, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'education_level'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'education_level', 'primary', 'Primary', NULL, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'education_level'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'education_level', 'secondary', 'Secondary', NULL, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'education_level'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'education_level', 'higher_secondary', 'Higher secondary', NULL, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'education_level'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'education_level', 'certificate', 'Certificate', NULL, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'education_level'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'education_level', 'diploma', 'Diploma', NULL, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'education_level'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'education_level', 'bachelors', 'Bachelor''s', NULL, 7, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'education_level'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'education_level', 'masters', 'Master''s', NULL, 8, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'education_level'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'education_level', 'doctorate', 'Doctorate', NULL, 9, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'education_level'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'education_level', 'professional_qualification', 'Professional qualification', NULL, 10, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'education_level'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'education_level', 'other', 'Other', NULL, 11, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'education_level'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'education_level', 'prefer_not_to_say', 'Prefer not to say', NULL, 12, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'education_level'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'education_stream', 'other', 'Other', NULL, 12, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'education_stream'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'degree_qualification', 'other', 'Other', NULL, 19, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'degree_qualification'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'employment_status', 'employed', 'Employed', NULL, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'employment_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'employment_status', 'self_employed', 'Self-employed', NULL, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'employment_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'employment_status', 'business_owner', 'Business owner', NULL, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'employment_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'employment_status', 'freelancer', 'Freelancer', NULL, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'employment_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'employment_status', 'homemaker', 'Homemaker', NULL, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'employment_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'employment_status', 'student', 'Student', NULL, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'employment_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'employment_status', 'not_currently_working', 'Not currently working', NULL, 7, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'employment_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'employment_status', 'retired', 'Retired', NULL, 8, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'employment_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'employment_status', 'unable_to_work', 'Unable to work', NULL, 9, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'employment_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'employment_status', 'other', 'Other', NULL, 10, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'employment_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'employment_status', 'prefer_not_to_say', 'Prefer not to say', NULL, 11, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'employment_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'employment_sector', 'government', 'Government', NULL, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'employment_sector'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'employment_sector', 'public_sector', 'Public sector', NULL, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'employment_sector'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'employment_sector', 'private_sector', 'Private sector', NULL, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'employment_sector'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'employment_sector', 'multinational', 'Multinational', NULL, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'employment_sector'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'employment_sector', 'non_profit_ngo', 'Non-profit/NGO', NULL, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'employment_sector'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'employment_sector', 'family_business', 'Family business', NULL, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'employment_sector'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'employment_sector', 'self_employed', 'Self-employed', NULL, 7, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'employment_sector'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'employment_sector', 'other', 'Other', NULL, 8, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'employment_sector'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'employment_sector', 'prefer_not_to_say', 'Prefer not to say', NULL, 9, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'employment_sector'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'industry', 'it_software', 'IT/Software', NULL, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'industry'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'industry', 'banking_finance', 'Banking/Finance', NULL, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'industry'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'industry', 'healthcare', 'Healthcare', NULL, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'industry'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'industry', 'education', 'Education', NULL, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'industry'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'industry', 'engineering_manufacturing', 'Engineering/Manufacturing', NULL, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'industry'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'industry', 'government', 'Government', NULL, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'industry'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'industry', 'legal', 'Legal', NULL, 7, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'industry'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'industry', 'hospitality', 'Hospitality', NULL, 8, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'industry'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'industry', 'retail', 'Retail', NULL, 9, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'industry'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'industry', 'media_entertainment', 'Media/Entertainment', NULL, 10, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'industry'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'industry', 'agriculture', 'Agriculture', NULL, 11, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'industry'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'industry', 'construction_real_estate', 'Construction/Real Estate', NULL, 12, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'industry'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'industry', 'consulting', 'Consulting', NULL, 13, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'industry'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'industry', 'transport_logistics', 'Transport/Logistics', NULL, 14, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'industry'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'industry', 'other', 'Other', NULL, 15, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'industry'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'occupation', 'engineer', 'Engineer', NULL, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'occupation'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'occupation', 'software_professional', 'Software professional', NULL, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'occupation'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'occupation', 'doctor', 'Doctor', NULL, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'occupation'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'occupation', 'nurse', 'Nurse', NULL, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'occupation'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'occupation', 'teacher', 'Teacher', NULL, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'occupation'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'occupation', 'professor', 'Professor', NULL, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'occupation'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'occupation', 'accountant', 'Accountant', NULL, 7, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'occupation'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'occupation', 'lawyer', 'Lawyer', NULL, 8, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'occupation'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'occupation', 'architect', 'Architect', NULL, 9, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'occupation'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'occupation', 'government_employee', 'Government employee', NULL, 10, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'occupation'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'occupation', 'civil_servant', 'Civil servant', NULL, 11, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'occupation'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'occupation', 'business_owner', 'Business owner', NULL, 12, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'occupation'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'occupation', 'entrepreneur', 'Entrepreneur', NULL, 13, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'occupation'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'occupation', 'artist', 'Artist', NULL, 14, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'occupation'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'occupation', 'designer', 'Designer', NULL, 15, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'occupation'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'occupation', 'sales_marketing', 'Sales/Marketing', NULL, 16, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'occupation'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'occupation', 'consultant', 'Consultant', NULL, 17, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'occupation'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'occupation', 'researcher', 'Researcher', NULL, 18, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'occupation'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'occupation', 'skilled_trades', 'Skilled trades', NULL, 19, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'occupation'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'occupation', 'homemaker', 'Homemaker', NULL, 20, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'occupation'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'occupation', 'student', 'Student', NULL, 21, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'occupation'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'occupation', 'other', 'Other', NULL, 22, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'occupation'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'annual_income_inr', 'below_2_lakh', 'Below ₹2 lakh', NULL, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'annual_income_inr'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'annual_income_inr', '2_5_lakh', '₹2–5 lakh', NULL, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'annual_income_inr'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'annual_income_inr', '5_10_lakh', '₹5–10 lakh', NULL, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'annual_income_inr'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'annual_income_inr', '10_15_lakh', '₹10–15 lakh', NULL, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'annual_income_inr'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'annual_income_inr', '15_20_lakh', '₹15–20 lakh', NULL, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'annual_income_inr'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'annual_income_inr', '20_30_lakh', '₹20–30 lakh', NULL, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'annual_income_inr'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'annual_income_inr', '30_50_lakh', '₹30–50 lakh', NULL, 7, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'annual_income_inr'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'annual_income_inr', '50_lakh_1_crore', '₹50 lakh–₹1 crore', NULL, 8, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'annual_income_inr'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'annual_income_inr', 'above_1_crore', 'Above ₹1 crore', NULL, 9, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'annual_income_inr'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'annual_income_inr', 'prefer_not_to_say', 'Prefer not to say', NULL, 10, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'annual_income_inr'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'family_type', 'nuclear', 'Nuclear', NULL, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'family_type'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'family_type', 'joint', 'Joint', NULL, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'family_type'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'family_type', 'extended', 'Extended', NULL, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'family_type'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'family_type', 'other', 'Other', NULL, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'family_type'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'family_type', 'prefer_not_to_say', 'Prefer not to say', NULL, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'family_type'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'family_values', 'traditional', 'Traditional', NULL, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'family_values'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'family_values', 'moderate', 'Moderate', NULL, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'family_values'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'family_values', 'liberal', 'Liberal', NULL, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'family_values'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'family_values', 'prefer_to_describe', 'Prefer to describe', NULL, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'family_values'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'family_values', 'prefer_not_to_say', 'Prefer not to say', NULL, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'family_values'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'parent_status', 'employed', 'Employed', NULL, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'parent_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'parent_status', 'self_employed', 'Self-employed', NULL, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'parent_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'parent_status', 'business', 'Business', NULL, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'parent_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'parent_status', 'homemaker', 'Homemaker', NULL, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'parent_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'parent_status', 'retired', 'Retired', NULL, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'parent_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'parent_status', 'deceased', 'Deceased', NULL, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'parent_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'parent_status', 'not_in_contact', 'Not in contact', NULL, 7, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'parent_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'parent_status', 'prefer_not_to_say', 'Prefer not to say', NULL, 8, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'parent_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'parent_status', 'other', 'Other', NULL, 9, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'parent_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'food_preference', 'vegetarian', 'Vegetarian', NULL, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'food_preference'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'food_preference', 'eggetarian', 'Eggetarian', NULL, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'food_preference'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'food_preference', 'non_vegetarian', 'Non-vegetarian', NULL, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'food_preference'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'food_preference', 'vegan', 'Vegan', NULL, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'food_preference'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'food_preference', 'pescatarian', 'Pescatarian', NULL, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'food_preference'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'food_preference', 'other', 'Other', NULL, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'food_preference'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'food_preference', 'prefer_not_to_say', 'Prefer not to say', NULL, 7, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'food_preference'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'smoking_habit', 'no', 'No', NULL, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'smoking_habit'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'smoking_habit', 'occasionally', 'Occasionally', NULL, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'smoking_habit'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'smoking_habit', 'yes', 'Yes', NULL, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'smoking_habit'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'smoking_habit', 'prefer_not_to_say', 'Prefer not to say', NULL, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'smoking_habit'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'drinking_habit', 'no', 'No', NULL, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'drinking_habit'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'drinking_habit', 'occasionally', 'Occasionally', NULL, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'drinking_habit'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'drinking_habit', 'socially', 'Socially', NULL, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'drinking_habit'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'drinking_habit', 'yes', 'Yes', NULL, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'drinking_habit'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'drinking_habit', 'prefer_not_to_say', 'Prefer not to say', NULL, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'drinking_habit'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'fitness_exercise', 'regular', 'Regular', NULL, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'fitness_exercise'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'fitness_exercise', 'sometimes', 'Sometimes', NULL, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'fitness_exercise'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'fitness_exercise', 'rarely', 'Rarely', NULL, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'fitness_exercise'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'fitness_exercise', 'not_currently', 'Not currently', NULL, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'fitness_exercise'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'fitness_exercise', 'prefer_not_to_say', 'Prefer not to say', NULL, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'fitness_exercise'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'hobbies_interests', 'reading', 'Reading', NULL, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'hobbies_interests'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'hobbies_interests', 'music', 'Music', NULL, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'hobbies_interests'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'hobbies_interests', 'movies', 'Movies', NULL, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'hobbies_interests'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'hobbies_interests', 'travel', 'Travel', NULL, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'hobbies_interests'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'hobbies_interests', 'cooking', 'Cooking', NULL, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'hobbies_interests'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'hobbies_interests', 'sports', 'Sports', NULL, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'hobbies_interests'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'hobbies_interests', 'fitness', 'Fitness', NULL, 7, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'hobbies_interests'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'hobbies_interests', 'art', 'Art', NULL, 8, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'hobbies_interests'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'hobbies_interests', 'photography', 'Photography', NULL, 9, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'hobbies_interests'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'hobbies_interests', 'gardening', 'Gardening', NULL, 10, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'hobbies_interests'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'hobbies_interests', 'volunteering', 'Volunteering', NULL, 11, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'hobbies_interests'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'hobbies_interests', 'technology', 'Technology', NULL, 12, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'hobbies_interests'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'hobbies_interests', 'gaming', 'Gaming', NULL, 13, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'hobbies_interests'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'hobbies_interests', 'dance', 'Dance', NULL, 14, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'hobbies_interests'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'hobbies_interests', 'writing', 'Writing', NULL, 15, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'hobbies_interests'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'hobbies_interests', 'other', 'Other', NULL, 16, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'hobbies_interests'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'pets_preference', 'has_pets', 'Has pets', NULL, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'pets_preference'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'pets_preference', 'likes_pets', 'Likes pets', NULL, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'pets_preference'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'pets_preference', 'comfortable_with_pets', 'Comfortable with pets', NULL, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'pets_preference'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'pets_preference', 'does_not_prefer_pets', 'Does not prefer pets', NULL, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'pets_preference'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'pets_preference', 'allergic', 'Allergic', NULL, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'pets_preference'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'pets_preference', 'prefer_not_to_say', 'Prefer not to say', NULL, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'pets_preference'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'travel_preference', 'enjoys_travel', 'Enjoys travel', NULL, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'travel_preference'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'travel_preference', 'occasional_travel', 'Occasional travel', NULL, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'travel_preference'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'travel_preference', 'prefer_staying_local', 'Prefer staying local', NULL, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'travel_preference'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'travel_preference', 'depends', 'Depends', NULL, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'travel_preference'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'travel_preference', 'prefer_not_to_say', 'Prefer not to say', NULL, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'travel_preference'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'personality', 'introvert', 'Introvert', NULL, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'personality'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'personality', 'extrovert', 'Extrovert', NULL, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'personality'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'personality', 'ambivert', 'Ambivert', NULL, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'personality'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'personality', 'prefer_to_describe', 'Prefer to describe', NULL, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'personality'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'manglik_status', 'manglik', 'Manglik', NULL, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'manglik_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'manglik_status', 'non_manglik', 'Non-Manglik', NULL, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'manglik_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'manglik_status', 'anshik_manglik', 'Anshik Manglik', NULL, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'manglik_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'manglik_status', 'dont_know', 'Don''t know', NULL, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'manglik_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'manglik_status', 'not_applicable', 'Not applicable', NULL, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'manglik_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'manglik_status', 'prefer_not_to_say', 'Prefer not to say', NULL, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'manglik_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'rashi', 'mesh', 'Mesh (Aries)', NULL, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'rashi'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'rashi', 'vrishabh', 'Vrishabh (Taurus)', NULL, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'rashi'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'rashi', 'mithun', 'Mithun (Gemini)', NULL, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'rashi'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'rashi', 'karka', 'Karka (Cancer)', NULL, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'rashi'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'rashi', 'simha', 'Simha (Leo)', NULL, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'rashi'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'rashi', 'kanya', 'Kanya (Virgo)', NULL, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'rashi'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'rashi', 'tula', 'Tula (Libra)', NULL, 7, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'rashi'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'rashi', 'vrishchik', 'Vrishchik (Scorpio)', NULL, 8, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'rashi'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'rashi', 'dhanu', 'Dhanu (Sagittarius)', NULL, 9, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'rashi'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'rashi', 'makar', 'Makar (Capricorn)', NULL, 10, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'rashi'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'rashi', 'kumbh', 'Kumbh (Aquarius)', NULL, 11, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'rashi'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'rashi', 'meen', 'Meen (Pisces)', NULL, 12, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'rashi'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'rashi', 'dont_know', 'Don''t know', NULL, 13, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'rashi'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'nakshatra', 'ashwini', 'Ashwini', NULL, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'nakshatra'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'nakshatra', 'bharani', 'Bharani', NULL, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'nakshatra'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'nakshatra', 'krittika', 'Krittika', NULL, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'nakshatra'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'nakshatra', 'rohini', 'Rohini', NULL, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'nakshatra'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'nakshatra', 'mrigashira', 'Mrigashira', NULL, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'nakshatra'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'nakshatra', 'ardra', 'Ardra', NULL, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'nakshatra'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'nakshatra', 'punarvasu', 'Punarvasu', NULL, 7, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'nakshatra'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'nakshatra', 'pushya', 'Pushya', NULL, 8, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'nakshatra'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'nakshatra', 'ashlesha', 'Ashlesha', NULL, 9, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'nakshatra'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'nakshatra', 'magha', 'Magha', NULL, 10, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'nakshatra'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'nakshatra', 'purva_phalguni', 'Purva Phalguni', NULL, 11, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'nakshatra'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'nakshatra', 'uttara_phalguni', 'Uttara Phalguni', NULL, 12, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'nakshatra'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'nakshatra', 'hasta', 'Hasta', NULL, 13, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'nakshatra'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'nakshatra', 'chitra', 'Chitra', NULL, 14, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'nakshatra'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'nakshatra', 'swati', 'Swati', NULL, 15, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'nakshatra'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'nakshatra', 'vishakha', 'Vishakha', NULL, 16, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'nakshatra'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'nakshatra', 'anuradha', 'Anuradha', NULL, 17, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'nakshatra'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'nakshatra', 'jyeshtha', 'Jyeshtha', NULL, 18, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'nakshatra'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'nakshatra', 'mula', 'Mula', NULL, 19, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'nakshatra'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'nakshatra', 'purva_ashadha', 'Purva Ashadha', NULL, 20, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'nakshatra'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'nakshatra', 'uttara_ashadha', 'Uttara Ashadha', NULL, 21, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'nakshatra'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'nakshatra', 'shravana', 'Shravana', NULL, 22, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'nakshatra'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'nakshatra', 'dhanishta', 'Dhanishta', NULL, 23, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'nakshatra'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'nakshatra', 'shatabhisha', 'Shatabhisha', NULL, 24, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'nakshatra'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'nakshatra', 'purva_bhadrapada', 'Purva Bhadrapada', NULL, 25, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'nakshatra'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'nakshatra', 'uttara_bhadrapada', 'Uttara Bhadrapada', NULL, 26, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'nakshatra'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'nakshatra', 'revati', 'Revati', NULL, 27, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'nakshatra'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'nakshatra', 'dont_know', 'Don''t know', NULL, 28, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'nakshatra'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'preference_wildcard', 'any', 'Any', NULL, 1, TRUE, FALSE, '{"isWildcard":true}'::jsonb FROM public.lookup_categories WHERE category_code = 'preference_wildcard'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'preference_wildcard', 'no_preference', 'No preference', NULL, 2, TRUE, FALSE, '{"isWildcard":true}'::jsonb FROM public.lookup_categories WHERE category_code = 'preference_wildcard'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'preference_wildcard', 'no_bar', 'No bar', NULL, 3, TRUE, FALSE, '{"isWildcard":true}'::jsonb FROM public.lookup_categories WHERE category_code = 'preference_wildcard'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'preference_wildcard', 'open_to_discussion', 'Open to discussion', NULL, 4, TRUE, FALSE, '{"isWildcard":true}'::jsonb FROM public.lookup_categories WHERE category_code = 'preference_wildcard'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'preference_wildcard', 'not_specified', 'Not specified', NULL, 5, TRUE, FALSE, '{"isWildcard":true}'::jsonb FROM public.lookup_categories WHERE category_code = 'preference_wildcard'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'photo_visibility', 'blurred', 'Blurred Teaser (Default — Privacy Protected)', NULL, 1, TRUE, TRUE, '{"workbookLabel":"Members (Blurred)"}'::jsonb FROM public.lookup_categories WHERE category_code = 'photo_visibility'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'photo_visibility', 'after_mutual_interest', 'Clear Only After Mutual Interest', NULL, 2, TRUE, TRUE, '{"workbookLabel":"Hidden until interest accepted"}'::jsonb FROM public.lookup_categories WHERE category_code = 'photo_visibility'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'photo_visibility', 'by_owner_approval', 'Clear Only By Explicit Owner Approval', NULL, 3, TRUE, TRUE, '{"workbookLabel":"Accepted connections"}'::jsonb FROM public.lookup_categories WHERE category_code = 'photo_visibility'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'photo_visibility', 'hidden', 'Completely Hidden (Only Me)', NULL, 4, TRUE, TRUE, '{"workbookLabel":"Only me"}'::jsonb FROM public.lookup_categories WHERE category_code = 'photo_visibility'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'profile_visibility', 'visible_to_members', 'Visible to members', NULL, 1, TRUE, TRUE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'profile_visibility'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'profile_visibility', 'hidden', 'Hidden', NULL, 2, TRUE, TRUE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'profile_visibility'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'profile_visibility', 'paused', 'Paused', NULL, 3, TRUE, TRUE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'profile_visibility'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'profile_visibility', 'only_approved_members', 'Only approved members', NULL, 4, TRUE, TRUE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'profile_visibility'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'verification_status', 'not_started', 'Not started', NULL, 1, TRUE, TRUE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'verification_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'verification_status', 'pending', 'Pending', NULL, 2, TRUE, TRUE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'verification_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'verification_status', 'verified', 'Verified', NULL, 3, TRUE, TRUE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'verification_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'verification_status', 'rejected', 'Rejected', NULL, 4, TRUE, TRUE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'verification_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'verification_status', 'expired', 'Expired', NULL, 5, TRUE, TRUE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'verification_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'verification_status', 'requires_resubmission', 'Requires resubmission', NULL, 6, TRUE, TRUE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'verification_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'profile_status', 'draft', 'Draft', NULL, 1, TRUE, TRUE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'profile_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'profile_status', 'pending_review', 'Pending review', NULL, 2, TRUE, TRUE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'profile_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'profile_status', 'published', 'Active / Published', NULL, 3, TRUE, TRUE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'profile_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'profile_status', 'paused', 'Paused', NULL, 4, TRUE, TRUE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'profile_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'profile_status', 'hidden', 'Hidden', NULL, 5, TRUE, TRUE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'profile_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'profile_status', 'suspended', 'Suspended', NULL, 6, TRUE, TRUE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'profile_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'profile_status', 'deletion_requested', 'Deletion requested', NULL, 7, TRUE, TRUE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'profile_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'profile_status', 'deleted', 'Deleted', NULL, 8, TRUE, TRUE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'profile_status'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'subscription_plan', 'free', 'Free', NULL, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'subscription_plan'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'subscription_plan', 'basic', 'Basic', NULL, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'subscription_plan'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'subscription_plan', 'plus', 'Plus', NULL, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'subscription_plan'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'subscription_plan', 'premium', 'Premium', NULL, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'subscription_plan'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'subscription_plan', 'assisted', 'Assisted (Elite)', NULL, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'subscription_plan'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'subscription_plan', 'other', 'Other', NULL, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'subscription_plan'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'currency', 'INR', 'INR — Indian Rupee (₹)', NULL, 1, TRUE, FALSE, '{"iso4217":"INR","symbol":"₹"}'::jsonb FROM public.lookup_categories WHERE category_code = 'currency'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'currency', 'USD', 'USD — US Dollar ($)', NULL, 2, TRUE, FALSE, '{"iso4217":"USD","symbol":"$"}'::jsonb FROM public.lookup_categories WHERE category_code = 'currency'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'currency', 'GBP', 'GBP — British Pound (£)', NULL, 3, TRUE, FALSE, '{"iso4217":"GBP","symbol":"£"}'::jsonb FROM public.lookup_categories WHERE category_code = 'currency'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'currency', 'EUR', 'EUR — Euro (€)', NULL, 4, TRUE, FALSE, '{"iso4217":"EUR","symbol":"€"}'::jsonb FROM public.lookup_categories WHERE category_code = 'currency'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'currency', 'AUD', 'AUD — Australian Dollar (A$)', NULL, 5, TRUE, FALSE, '{"iso4217":"AUD","symbol":"A$"}'::jsonb FROM public.lookup_categories WHERE category_code = 'currency'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'currency', 'CAD', 'CAD — Canadian Dollar (C$)', NULL, 6, TRUE, FALSE, '{"iso4217":"CAD","symbol":"C$"}'::jsonb FROM public.lookup_categories WHERE category_code = 'currency'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'currency', 'AED', 'AED — UAE Dirham', NULL, 7, TRUE, FALSE, '{"iso4217":"AED","symbol":"AED"}'::jsonb FROM public.lookup_categories WHERE category_code = 'currency'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'currency', 'SGD', 'SGD — Singapore Dollar (S$)', NULL, 8, TRUE, FALSE, '{"iso4217":"SGD","symbol":"S$"}'::jsonb FROM public.lookup_categories WHERE category_code = 'currency'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'currency', 'NZD', 'NZD — New Zealand Dollar', NULL, 9, TRUE, FALSE, '{"iso4217":"NZD","symbol":"NZ$"}'::jsonb FROM public.lookup_categories WHERE category_code = 'currency'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'currency', 'CHF', 'CHF — Swiss Franc', NULL, 10, TRUE, FALSE, '{"iso4217":"CHF","symbol":"CHF"}'::jsonb FROM public.lookup_categories WHERE category_code = 'currency'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'currency', 'JPY', 'JPY — Japanese Yen', NULL, 11, TRUE, FALSE, '{"iso4217":"JPY","symbol":"¥"}'::jsonb FROM public.lookup_categories WHERE category_code = 'currency'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'currency', 'OTHER', 'Other', NULL, 12, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'currency'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '137', '4''6" (137 cm)', NULL, 1, TRUE, FALSE, '{"cm":137,"feet":4,"inches":6}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '138', '4''6" (138 cm)', NULL, 2, TRUE, FALSE, '{"cm":138,"feet":4,"inches":6}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '139', '4''7" (139 cm)', NULL, 3, TRUE, FALSE, '{"cm":139,"feet":4,"inches":7}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '140', '4''7" (140 cm)', NULL, 4, TRUE, FALSE, '{"cm":140,"feet":4,"inches":7}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '141', '4''8" (141 cm)', NULL, 5, TRUE, FALSE, '{"cm":141,"feet":4,"inches":8}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '142', '4''8" (142 cm)', NULL, 6, TRUE, FALSE, '{"cm":142,"feet":4,"inches":8}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '143', '4''8" (143 cm)', NULL, 7, TRUE, FALSE, '{"cm":143,"feet":4,"inches":8}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '144', '4''9" (144 cm)', NULL, 8, TRUE, FALSE, '{"cm":144,"feet":4,"inches":9}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '145', '4''9" (145 cm)', NULL, 9, TRUE, FALSE, '{"cm":145,"feet":4,"inches":9}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '146', '4''9" (146 cm)', NULL, 10, TRUE, FALSE, '{"cm":146,"feet":4,"inches":9}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '147', '4''10" (147 cm)', NULL, 11, TRUE, FALSE, '{"cm":147,"feet":4,"inches":10}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '148', '4''10" (148 cm)', NULL, 12, TRUE, FALSE, '{"cm":148,"feet":4,"inches":10}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '149', '4''11" (149 cm)', NULL, 13, TRUE, FALSE, '{"cm":149,"feet":4,"inches":11}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '150', '4''11" (150 cm)', NULL, 14, TRUE, FALSE, '{"cm":150,"feet":4,"inches":11}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '151', '4''11" (151 cm)', NULL, 15, TRUE, FALSE, '{"cm":151,"feet":4,"inches":11}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '152', '5''0" (152 cm)', NULL, 16, TRUE, FALSE, '{"cm":152,"feet":5,"inches":0}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '153', '5''0" (153 cm)', NULL, 17, TRUE, FALSE, '{"cm":153,"feet":5,"inches":0}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '154', '5''1" (154 cm)', NULL, 18, TRUE, FALSE, '{"cm":154,"feet":5,"inches":1}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '155', '5''1" (155 cm)', NULL, 19, TRUE, FALSE, '{"cm":155,"feet":5,"inches":1}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '156', '5''1" (156 cm)', NULL, 20, TRUE, FALSE, '{"cm":156,"feet":5,"inches":1}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '157', '5''2" (157 cm)', NULL, 21, TRUE, FALSE, '{"cm":157,"feet":5,"inches":2}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '158', '5''2" (158 cm)', NULL, 22, TRUE, FALSE, '{"cm":158,"feet":5,"inches":2}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '159', '5''3" (159 cm)', NULL, 23, TRUE, FALSE, '{"cm":159,"feet":5,"inches":3}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '160', '5''3" (160 cm)', NULL, 24, TRUE, FALSE, '{"cm":160,"feet":5,"inches":3}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '161', '5''3" (161 cm)', NULL, 25, TRUE, FALSE, '{"cm":161,"feet":5,"inches":3}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '162', '5''4" (162 cm)', NULL, 26, TRUE, FALSE, '{"cm":162,"feet":5,"inches":4}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '163', '5''4" (163 cm)', NULL, 27, TRUE, FALSE, '{"cm":163,"feet":5,"inches":4}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '164', '5''5" (164 cm)', NULL, 28, TRUE, FALSE, '{"cm":164,"feet":5,"inches":5}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '165', '5''5" (165 cm)', NULL, 29, TRUE, FALSE, '{"cm":165,"feet":5,"inches":5}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '166', '5''5" (166 cm)', NULL, 30, TRUE, FALSE, '{"cm":166,"feet":5,"inches":5}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '167', '5''6" (167 cm)', NULL, 31, TRUE, FALSE, '{"cm":167,"feet":5,"inches":6}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '168', '5''6" (168 cm)', NULL, 32, TRUE, FALSE, '{"cm":168,"feet":5,"inches":6}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '169', '5''7" (169 cm)', NULL, 33, TRUE, FALSE, '{"cm":169,"feet":5,"inches":7}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '170', '5''7" (170 cm)', NULL, 34, TRUE, FALSE, '{"cm":170,"feet":5,"inches":7}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '171', '5''7" (171 cm)', NULL, 35, TRUE, FALSE, '{"cm":171,"feet":5,"inches":7}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '172', '5''8" (172 cm)', NULL, 36, TRUE, FALSE, '{"cm":172,"feet":5,"inches":8}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '173', '5''8" (173 cm)', NULL, 37, TRUE, FALSE, '{"cm":173,"feet":5,"inches":8}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '174', '5''9" (174 cm)', NULL, 38, TRUE, FALSE, '{"cm":174,"feet":5,"inches":9}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '175', '5''9" (175 cm)', NULL, 39, TRUE, FALSE, '{"cm":175,"feet":5,"inches":9}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '176', '5''9" (176 cm)', NULL, 40, TRUE, FALSE, '{"cm":176,"feet":5,"inches":9}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '177', '5''10" (177 cm)', NULL, 41, TRUE, FALSE, '{"cm":177,"feet":5,"inches":10}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '178', '5''10" (178 cm)', NULL, 42, TRUE, FALSE, '{"cm":178,"feet":5,"inches":10}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '179', '5''10" (179 cm)', NULL, 43, TRUE, FALSE, '{"cm":179,"feet":5,"inches":10}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '180', '5''11" (180 cm)', NULL, 44, TRUE, FALSE, '{"cm":180,"feet":5,"inches":11}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '181', '5''11" (181 cm)', NULL, 45, TRUE, FALSE, '{"cm":181,"feet":5,"inches":11}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '182', '6''0" (182 cm)', NULL, 46, TRUE, FALSE, '{"cm":182,"feet":6,"inches":0}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '183', '6''0" (183 cm)', NULL, 47, TRUE, FALSE, '{"cm":183,"feet":6,"inches":0}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '184', '6''0" (184 cm)', NULL, 48, TRUE, FALSE, '{"cm":184,"feet":6,"inches":0}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '185', '6''1" (185 cm)', NULL, 49, TRUE, FALSE, '{"cm":185,"feet":6,"inches":1}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '186', '6''1" (186 cm)', NULL, 50, TRUE, FALSE, '{"cm":186,"feet":6,"inches":1}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '187', '6''2" (187 cm)', NULL, 51, TRUE, FALSE, '{"cm":187,"feet":6,"inches":2}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '188', '6''2" (188 cm)', NULL, 52, TRUE, FALSE, '{"cm":188,"feet":6,"inches":2}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '189', '6''2" (189 cm)', NULL, 53, TRUE, FALSE, '{"cm":189,"feet":6,"inches":2}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '190', '6''3" (190 cm)', NULL, 54, TRUE, FALSE, '{"cm":190,"feet":6,"inches":3}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '191', '6''3" (191 cm)', NULL, 55, TRUE, FALSE, '{"cm":191,"feet":6,"inches":3}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '192', '6''4" (192 cm)', NULL, 56, TRUE, FALSE, '{"cm":192,"feet":6,"inches":4}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '193', '6''4" (193 cm)', NULL, 57, TRUE, FALSE, '{"cm":193,"feet":6,"inches":4}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '194', '6''4" (194 cm)', NULL, 58, TRUE, FALSE, '{"cm":194,"feet":6,"inches":4}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '195', '6''5" (195 cm)', NULL, 59, TRUE, FALSE, '{"cm":195,"feet":6,"inches":5}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '196', '6''5" (196 cm)', NULL, 60, TRUE, FALSE, '{"cm":196,"feet":6,"inches":5}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '197', '6''6" (197 cm)', NULL, 61, TRUE, FALSE, '{"cm":197,"feet":6,"inches":6}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '198', '6''6" (198 cm)', NULL, 62, TRUE, FALSE, '{"cm":198,"feet":6,"inches":6}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '199', '6''6" (199 cm)', NULL, 63, TRUE, FALSE, '{"cm":199,"feet":6,"inches":6}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '200', '6''7" (200 cm)', NULL, 64, TRUE, FALSE, '{"cm":200,"feet":6,"inches":7}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '201', '6''7" (201 cm)', NULL, 65, TRUE, FALSE, '{"cm":201,"feet":6,"inches":7}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '202', '6''8" (202 cm)', NULL, 66, TRUE, FALSE, '{"cm":202,"feet":6,"inches":8}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '203', '6''8" (203 cm)', NULL, 67, TRUE, FALSE, '{"cm":203,"feet":6,"inches":8}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '204', '6''8" (204 cm)', NULL, 68, TRUE, FALSE, '{"cm":204,"feet":6,"inches":8}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '205', '6''9" (205 cm)', NULL, 69, TRUE, FALSE, '{"cm":205,"feet":6,"inches":9}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '206', '6''9" (206 cm)', NULL, 70, TRUE, FALSE, '{"cm":206,"feet":6,"inches":9}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '207', '6''9" (207 cm)', NULL, 71, TRUE, FALSE, '{"cm":207,"feet":6,"inches":9}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '208', '6''10" (208 cm)', NULL, 72, TRUE, FALSE, '{"cm":208,"feet":6,"inches":10}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '209', '6''10" (209 cm)', NULL, 73, TRUE, FALSE, '{"cm":209,"feet":6,"inches":10}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '210', '6''11" (210 cm)', NULL, 74, TRUE, FALSE, '{"cm":210,"feet":6,"inches":11}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '211', '6''11" (211 cm)', NULL, 75, TRUE, FALSE, '{"cm":211,"feet":6,"inches":11}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '212', '6''11" (212 cm)', NULL, 76, TRUE, FALSE, '{"cm":212,"feet":6,"inches":11}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'height_cm', '213', '7''0" (213 cm)', NULL, 77, TRUE, FALSE, '{"cm":213,"feet":7,"inches":0}'::jsonb FROM public.lookup_categories WHERE category_code = 'height_cm'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'seeking', 'bride', 'Bride', NULL, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'seeking'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'seeking', 'groom', 'Groom', NULL, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'seeking'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'seeking', 'life_partner_companion', 'Life partner / Companion', NULL, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'seeking'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'seeking', 'remarriage_partner', 'Remarriage partner', NULL, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'seeking'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'seeking', 'open_to_discussion', 'Open to discussion', NULL, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'seeking'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'seeking', 'other', 'Other', NULL, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'seeking'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'children_preference', 'open_to_children', 'Open to having children', NULL, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'children_preference'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'children_preference', 'prefer_no_children', 'Prefer not to have children', NULL, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'children_preference'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'children_preference', 'okay_with_partner_children', 'Comfortable if partner has children', NULL, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'children_preference'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'children_preference', 'have_children_not_seeking_more', 'Have children, not seeking more', NULL, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'children_preference'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'children_preference', 'open_to_discussion', 'Open to discussion', NULL, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'children_preference'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'children_preference', 'no_preference', 'No preference', NULL, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'children_preference'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'children_preference', 'prefer_not_to_say', 'Prefer not to say', NULL, 7, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'children_preference'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'report_category', 'harassment_or_abuse', 'Harassment or Abuse', NULL, 1, TRUE, TRUE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'report_category'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'report_category', 'fake_or_impersonation', 'Suspected Fake / Impersonation', NULL, 2, TRUE, TRUE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'report_category'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'report_category', 'financial_solicitation', 'Financial Solicitation / Fraud', NULL, 3, TRUE, TRUE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'report_category'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'report_category', 'privacy_violation', 'Privacy Violation', NULL, 4, TRUE, TRUE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'report_category'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'report_category', 'inappropriate_content', 'Inappropriate Content', NULL, 5, TRUE, TRUE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'report_category'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'report_category', 'underage_concern', 'Underage Concern', NULL, 6, TRUE, TRUE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'report_category'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'report_category', 'other', 'Other', NULL, 7, TRUE, TRUE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'report_category'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'block_reason', 'not_interested', 'Not interested', NULL, 1, TRUE, TRUE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'block_reason'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'block_reason', 'uncomfortable_behavior', 'Uncomfortable behavior', NULL, 2, TRUE, TRUE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'block_reason'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'block_reason', 'suspected_fake', 'Suspected fake profile', NULL, 3, TRUE, TRUE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'block_reason'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'block_reason', 'harassment', 'Harassment', NULL, 4, TRUE, TRUE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'block_reason'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'block_reason', 'other', 'Other', NULL, 5, TRUE, TRUE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'block_reason'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'support_ticket_category', 'account_help', 'Account Help', NULL, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'support_ticket_category'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'support_ticket_category', 'privacy_question', 'Privacy & Consent', NULL, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'support_ticket_category'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'support_ticket_category', 'billing_and_refund', 'Billing & Refund', NULL, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'support_ticket_category'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'support_ticket_category', 'assisted_matchmaking', 'Assisted Matchmaking', NULL, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'support_ticket_category'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'support_ticket_category', 'safety_escalation', 'Safety Escalation', NULL, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'support_ticket_category'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'support_ticket_category', 'technical_issue', 'Technical Issue', NULL, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'support_ticket_category'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'contact_topic', 'general_enquiry', 'General Enquiry', NULL, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'contact_topic'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'contact_topic', 'early_registration', 'Early Registration Interest', NULL, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'contact_topic'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'contact_topic', 'assisted_matchmaking', 'Assisted Matchmaking Consultation', NULL, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'contact_topic'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'contact_topic', 'family_delegation', 'Family Manager Delegation Question', NULL, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'contact_topic'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'contact_topic', 'privacy_safety_grievance', 'Privacy, Safety or Grievance', NULL, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories WHERE category_code = 'contact_topic'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'preferred_language', 'en', 'English', NULL, 1, TRUE, FALSE, '{"iso639":"en"}'::jsonb FROM public.lookup_categories WHERE category_code = 'preferred_language'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'preferred_language', 'mr', 'Marathi (मराठी)', NULL, 2, TRUE, FALSE, '{"iso639":"mr"}'::jsonb FROM public.lookup_categories WHERE category_code = 'preferred_language'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'preferred_language', 'hi', 'Hindi (हिन्दी)', NULL, 3, TRUE, FALSE, '{"iso639":"hi"}'::jsonb FROM public.lookup_categories WHERE category_code = 'preferred_language'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT id, 'preferred_language', 'gu', 'Gujarati (ગુજરાતી)', NULL, 4, TRUE, FALSE, '{"iso639":"gu"}'::jsonb FROM public.lookup_categories WHERE category_code = 'preferred_language'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;

-- 4. Upsert Level-1 Hierarchical Child Values (155 entries)
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'maratha', 'Maratha', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'hindu' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'brahmin', 'Brahmin', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'hindu' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'ckp', 'CKP (Chandraseniya Kayastha Prabhu)', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'hindu' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'marwari', 'Marwari', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'hindu' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'agarwal', 'Agarwal', p.id, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'hindu' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'gujarati_patel', 'Patel / Patidar', p.id, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'hindu' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'rajput', 'Rajput', p.id, 7, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'hindu' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'kayastha', 'Kayastha', p.id, 8, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'hindu' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'lingayat', 'Lingayat', p.id, 9, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'hindu' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'nair', 'Nair', p.id, 10, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'hindu' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'reddy', 'Reddy', p.id, 11, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'hindu' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'iyer_iyengar', 'Iyer / Iyengar', p.id, 12, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'hindu' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'sindhi', 'Sindhi', p.id, 13, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'hindu' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'khatri_arora', 'Khatri / Arora', p.id, 14, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'hindu' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'kunbi', 'Kunbi', p.id, 15, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'hindu' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'mali', 'Mali', p.id, 16, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'hindu' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'sonar_daivadnya', 'Sonar / Daivadnya', p.id, 17, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'hindu' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'bhandari', 'Bhandari', p.id, 18, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'hindu' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'hindu_other', 'Other', p.id, 19, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'hindu' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'hindu_not_specified', 'Not specified', p.id, 20, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'hindu' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'hindu_prefer_not_to_say', 'Prefer not to say', p.id, 21, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'hindu' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'sunni', 'Sunni', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'muslim' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'shia', 'Shia', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'muslim' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'bohra', 'Bohra', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'muslim' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'khoja', 'Khoja', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'muslim' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'memon', 'Memon', p.id, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'muslim' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'muslim_other', 'Other', p.id, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'muslim' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'muslim_not_specified', 'Not specified', p.id, 7, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'muslim' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'muslim_prefer_not_to_say', 'Prefer not to say', p.id, 8, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'muslim' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'roman_catholic', 'Roman Catholic', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'christian' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'protestant', 'Protestant', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'christian' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'orthodox', 'Orthodox', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'christian' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'syrian_christian', 'Syrian Christian', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'christian' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'east_indian_catholic', 'East Indian Catholic', p.id, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'christian' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'christian_other', 'Other', p.id, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'christian' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'christian_not_specified', 'Not specified', p.id, 7, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'christian' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'christian_prefer_not_to_say', 'Prefer not to say', p.id, 8, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'christian' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'jat_sikh', 'Jat Sikh', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'sikh' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'khatri_sikh', 'Khatri Sikh', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'sikh' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'ramgarhia', 'Ramgarhia', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'sikh' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'gursikh', 'Gursikh', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'sikh' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'sikh_other', 'Other', p.id, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'sikh' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'sikh_not_specified', 'Not specified', p.id, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'sikh' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'sikh_prefer_not_to_say', 'Prefer not to say', p.id, 7, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'sikh' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'shwetambar', 'Shwetambar', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'jain' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'digambar', 'Digambar', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'jain' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'oswal', 'Oswal', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'jain' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'khandelwal', 'Khandelwal', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'jain' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'jain_other', 'Other', p.id, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'jain' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'jain_not_specified', 'Not specified', p.id, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'jain' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'jain_prefer_not_to_say', 'Prefer not to say', p.id, 7, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'jain' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'navayana', 'Navayana / Ambedkarite Buddhist', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'buddhist' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'theravada', 'Theravada', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'buddhist' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'mahayana', 'Mahayana', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'buddhist' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'vajrayana', 'Vajrayana', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'buddhist' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'buddhist_other', 'Other', p.id, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'buddhist' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'buddhist_not_specified', 'Not specified', p.id, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'buddhist' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'buddhist_prefer_not_to_say', 'Prefer not to say', p.id, 7, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'buddhist' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'bene_israel', 'Bene Israel', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'jewish' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'cochin_jewish', 'Cochin Jewish', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'jewish' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'baghdadi_jewish', 'Baghdadi Jewish', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'jewish' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'jewish_other', 'Other', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'jewish' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'jewish_not_specified', 'Not specified', p.id, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'jewish' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'jewish_prefer_not_to_say', 'Prefer not to say', p.id, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'jewish' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'community_denomination', 'parsi_zoroastrian', 'Parsi / Zoroastrian', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'religion' AND p.lookup_code = 'other' WHERE c.category_code = 'community_denomination'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-MH', 'Maharashtra', p.id, 1, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-KA', 'Karnataka', p.id, 2, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-DL', 'Delhi (NCT)', p.id, 3, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-GJ', 'Gujarat', p.id, 4, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-TN', 'Tamil Nadu', p.id, 5, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-TG', 'Telangana', p.id, 6, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-WB', 'West Bengal', p.id, 7, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-UP', 'Uttar Pradesh', p.id, 8, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-RJ', 'Rajasthan', p.id, 9, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-KL', 'Kerala', p.id, 10, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-MP', 'Madhya Pradesh', p.id, 11, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-PB', 'Punjab', p.id, 12, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-HR', 'Haryana', p.id, 13, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-AP', 'Andhra Pradesh', p.id, 14, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-GA', 'Goa', p.id, 15, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-BR', 'Bihar', p.id, 16, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-OR', 'Odisha', p.id, 17, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-AS', 'Assam', p.id, 18, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-JH', 'Jharkhand', p.id, 19, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-CT', 'Chhattisgarh', p.id, 20, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-UT', 'Uttarakhand', p.id, 21, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-HP', 'Himachal Pradesh', p.id, 22, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-CH', 'Chandigarh', p.id, 23, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-JK', 'Jammu and Kashmir', p.id, 24, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-LA', 'Ladakh', p.id, 25, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-PY', 'Puducherry', p.id, 26, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-AR', 'Arunachal Pradesh', p.id, 27, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-MN', 'Manipur', p.id, 28, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-ML', 'Meghalaya', p.id, 29, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-MZ', 'Mizoram', p.id, 30, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-NL', 'Nagaland', p.id, 31, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-SK', 'Sikkim', p.id, 32, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-TR', 'Tripura', p.id, 33, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-AN', 'Andaman and Nicobar Islands', p.id, 34, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-DN', 'Dadra and Nagar Haveli and Daman and Diu', p.id, 35, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'IN-LD', 'Lakshadweep', p.id, 36, TRUE, FALSE, '{"countryIso2":"IN"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'IN' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'US-CA', 'California', p.id, 1, TRUE, FALSE, '{"countryIso2":"US"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'US' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'US-TX', 'Texas', p.id, 2, TRUE, FALSE, '{"countryIso2":"US"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'US' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'US-NY', 'New York', p.id, 3, TRUE, FALSE, '{"countryIso2":"US"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'US' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'US-NJ', 'New Jersey', p.id, 4, TRUE, FALSE, '{"countryIso2":"US"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'US' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'US-WA', 'Washington', p.id, 5, TRUE, FALSE, '{"countryIso2":"US"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'US' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'US-IL', 'Illinois', p.id, 6, TRUE, FALSE, '{"countryIso2":"US"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'US' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'US-MA', 'Massachusetts', p.id, 7, TRUE, FALSE, '{"countryIso2":"US"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'US' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'US-GA', 'Georgia', p.id, 8, TRUE, FALSE, '{"countryIso2":"US"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'US' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'US-VA', 'Virginia', p.id, 9, TRUE, FALSE, '{"countryIso2":"US"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'US' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'US-FL', 'Florida', p.id, 10, TRUE, FALSE, '{"countryIso2":"US"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'US' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'US-NC', 'North Carolina', p.id, 11, TRUE, FALSE, '{"countryIso2":"US"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'US' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'US-PA', 'Pennsylvania', p.id, 12, TRUE, FALSE, '{"countryIso2":"US"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'US' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'US-MI', 'Michigan', p.id, 13, TRUE, FALSE, '{"countryIso2":"US"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'US' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'US-OH', 'Ohio', p.id, 14, TRUE, FALSE, '{"countryIso2":"US"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'US' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'GB-ENG', 'England', p.id, 1, TRUE, FALSE, '{"countryIso2":"GB"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'GB' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'GB-SCT', 'Scotland', p.id, 2, TRUE, FALSE, '{"countryIso2":"GB"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'GB' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'GB-WLS', 'Wales', p.id, 3, TRUE, FALSE, '{"countryIso2":"GB"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'GB' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'GB-NIR', 'Northern Ireland', p.id, 4, TRUE, FALSE, '{"countryIso2":"GB"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'GB' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'CA-ON', 'Ontario', p.id, 1, TRUE, FALSE, '{"countryIso2":"CA"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'CA' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'CA-BC', 'British Columbia', p.id, 2, TRUE, FALSE, '{"countryIso2":"CA"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'CA' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'CA-AB', 'Alberta', p.id, 3, TRUE, FALSE, '{"countryIso2":"CA"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'CA' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'CA-QC', 'Quebec', p.id, 4, TRUE, FALSE, '{"countryIso2":"CA"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'CA' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'CA-MB', 'Manitoba', p.id, 5, TRUE, FALSE, '{"countryIso2":"CA"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'CA' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'CA-NS', 'Nova Scotia', p.id, 6, TRUE, FALSE, '{"countryIso2":"CA"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'CA' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'AU-NSW', 'New South Wales', p.id, 1, TRUE, FALSE, '{"countryIso2":"AU"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'AU' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'AU-VIC', 'Victoria', p.id, 2, TRUE, FALSE, '{"countryIso2":"AU"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'AU' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'AU-QLD', 'Queensland', p.id, 3, TRUE, FALSE, '{"countryIso2":"AU"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'AU' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'AU-WA', 'Western Australia', p.id, 4, TRUE, FALSE, '{"countryIso2":"AU"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'AU' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'AU-SA', 'South Australia', p.id, 5, TRUE, FALSE, '{"countryIso2":"AU"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'AU' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'AU-ACT', 'Australian Capital Territory', p.id, 6, TRUE, FALSE, '{"countryIso2":"AU"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'AU' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'AE-DU', 'Dubai', p.id, 1, TRUE, FALSE, '{"countryIso2":"AE"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'AE' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'AE-AZ', 'Abu Dhabi', p.id, 2, TRUE, FALSE, '{"countryIso2":"AE"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'AE' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'AE-SH', 'Sharjah', p.id, 3, TRUE, FALSE, '{"countryIso2":"AE"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'AE' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'AE-AJ', 'Ajman', p.id, 4, TRUE, FALSE, '{"countryIso2":"AE"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'AE' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'SG-01', 'Singapore', p.id, 1, TRUE, FALSE, '{"countryIso2":"SG"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'SG' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'DE-BE', 'Berlin', p.id, 1, TRUE, FALSE, '{"countryIso2":"DE"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'DE' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'DE-BY', 'Bavaria', p.id, 2, TRUE, FALSE, '{"countryIso2":"DE"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'DE' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'DE-HE', 'Hesse', p.id, 3, TRUE, FALSE, '{"countryIso2":"DE"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'DE' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'DE-NW', 'North Rhine-Westphalia', p.id, 4, TRUE, FALSE, '{"countryIso2":"DE"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'DE' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'DE-BW', 'Baden-Württemberg', p.id, 5, TRUE, FALSE, '{"countryIso2":"DE"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'DE' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'NZ-AUK', 'Auckland', p.id, 1, TRUE, FALSE, '{"countryIso2":"NZ"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'NZ' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'NZ-WGN', 'Wellington', p.id, 2, TRUE, FALSE, '{"countryIso2":"NZ"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'NZ' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'state_province', 'NZ-CAN', 'Canterbury', p.id, 3, TRUE, FALSE, '{"countryIso2":"NZ"}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'country' AND p.lookup_code = 'NZ' WHERE c.category_code = 'state_province'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'education_stream', 'arts', 'Arts', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'education_level' AND p.lookup_code = 'bachelors' WHERE c.category_code = 'education_stream'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'education_stream', 'science', 'Science', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'education_level' AND p.lookup_code = 'bachelors' WHERE c.category_code = 'education_stream'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'education_stream', 'commerce', 'Commerce', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'education_level' AND p.lookup_code = 'bachelors' WHERE c.category_code = 'education_stream'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'education_stream', 'engineering', 'Engineering', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'education_level' AND p.lookup_code = 'bachelors' WHERE c.category_code = 'education_stream'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'education_stream', 'medicine', 'Medicine', p.id, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'education_level' AND p.lookup_code = 'professional_qualification' WHERE c.category_code = 'education_stream'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'education_stream', 'law', 'Law', p.id, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'education_level' AND p.lookup_code = 'professional_qualification' WHERE c.category_code = 'education_stream'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'education_stream', 'management', 'Management', p.id, 7, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'education_level' AND p.lookup_code = 'masters' WHERE c.category_code = 'education_stream'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'education_stream', 'it_computer_science', 'IT/Computer Science', p.id, 8, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'education_level' AND p.lookup_code = 'bachelors' WHERE c.category_code = 'education_stream'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'education_stream', 'education', 'Education', p.id, 9, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'education_level' AND p.lookup_code = 'bachelors' WHERE c.category_code = 'education_stream'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'education_stream', 'design', 'Design', p.id, 10, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'education_level' AND p.lookup_code = 'bachelors' WHERE c.category_code = 'education_stream'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'education_stream', 'agriculture', 'Agriculture', p.id, 11, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'education_level' AND p.lookup_code = 'bachelors' WHERE c.category_code = 'education_stream'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;

-- 5. Upsert Level-2 Hierarchical Child Values (268 entries)
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'caste_subcaste', 'deshastha', 'Deshastha', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'community_denomination' AND p.lookup_code = 'brahmin' WHERE c.category_code = 'caste_subcaste'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'caste_subcaste', 'kokanastha_chitpavan', 'Kokanastha / Chitpavan', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'community_denomination' AND p.lookup_code = 'brahmin' WHERE c.category_code = 'caste_subcaste'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'caste_subcaste', 'karhade', 'Karhade', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'community_denomination' AND p.lookup_code = 'brahmin' WHERE c.category_code = 'caste_subcaste'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'caste_subcaste', 'saraswat_gsb', 'Saraswat / GSB', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'community_denomination' AND p.lookup_code = 'brahmin' WHERE c.category_code = 'caste_subcaste'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'caste_subcaste', 'kanyakubj', 'Kanyakubj', p.id, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'community_denomination' AND p.lookup_code = 'brahmin' WHERE c.category_code = 'caste_subcaste'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'caste_subcaste', 'gaur_brahmin', 'Gaur', p.id, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'community_denomination' AND p.lookup_code = 'brahmin' WHERE c.category_code = 'caste_subcaste'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'caste_subcaste', 'iyer', 'Iyer', p.id, 7, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'community_denomination' AND p.lookup_code = 'brahmin' WHERE c.category_code = 'caste_subcaste'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'caste_subcaste', 'iyengar', 'Iyengar', p.id, 8, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'community_denomination' AND p.lookup_code = 'brahmin' WHERE c.category_code = 'caste_subcaste'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'caste_subcaste', 'brahmin_no_bar', 'No bar', p.id, 9, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'community_denomination' AND p.lookup_code = 'brahmin' WHERE c.category_code = 'caste_subcaste'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'caste_subcaste', 'brahmin_other', 'Other', p.id, 10, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'community_denomination' AND p.lookup_code = 'brahmin' WHERE c.category_code = 'caste_subcaste'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'caste_subcaste', '96_kuli_maratha', '96 Kuli Maratha', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'community_denomination' AND p.lookup_code = 'maratha' WHERE c.category_code = 'caste_subcaste'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'caste_subcaste', 'deshmukh', 'Deshmukh', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'community_denomination' AND p.lookup_code = 'maratha' WHERE c.category_code = 'caste_subcaste'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'caste_subcaste', 'kunbi_maratha', 'Kunbi Maratha', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'community_denomination' AND p.lookup_code = 'maratha' WHERE c.category_code = 'caste_subcaste'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'caste_subcaste', 'maratha_no_bar', 'No bar', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'community_denomination' AND p.lookup_code = 'maratha' WHERE c.category_code = 'caste_subcaste'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'caste_subcaste', 'maratha_other', 'Other', p.id, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'community_denomination' AND p.lookup_code = 'maratha' WHERE c.category_code = 'caste_subcaste'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'caste_subcaste', 'leva_patel', 'Leva Patel', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'community_denomination' AND p.lookup_code = 'gujarati_patel' WHERE c.category_code = 'caste_subcaste'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'caste_subcaste', 'kadva_patel', 'Kadva Patel', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'community_denomination' AND p.lookup_code = 'gujarati_patel' WHERE c.category_code = 'caste_subcaste'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'caste_subcaste', 'patel_no_bar', 'No bar', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'community_denomination' AND p.lookup_code = 'gujarati_patel' WHERE c.category_code = 'caste_subcaste'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'caste_subcaste', 'patel_other', 'Other', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'community_denomination' AND p.lookup_code = 'gujarati_patel' WHERE c.category_code = 'caste_subcaste'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'caste_subcaste', 'murtipujak', 'Murtipujak', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'community_denomination' AND p.lookup_code = 'shwetambar' WHERE c.category_code = 'caste_subcaste'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'caste_subcaste', 'sthanakvasi', 'Sthanakvasi', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'community_denomination' AND p.lookup_code = 'shwetambar' WHERE c.category_code = 'caste_subcaste'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'caste_subcaste', 'terapanthi', 'Terapanthi', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'community_denomination' AND p.lookup_code = 'shwetambar' WHERE c.category_code = 'caste_subcaste'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'caste_subcaste', 'shwetambar_no_bar', 'No bar', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'community_denomination' AND p.lookup_code = 'shwetambar' WHERE c.category_code = 'caste_subcaste'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'caste_subcaste', 'bisapanthi', 'Bisapanthi', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'community_denomination' AND p.lookup_code = 'digambar' WHERE c.category_code = 'caste_subcaste'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'caste_subcaste', 'terapanthi_digambar', 'Terapanthi', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'community_denomination' AND p.lookup_code = 'digambar' WHERE c.category_code = 'caste_subcaste'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'caste_subcaste', 'digambar_no_bar', 'No bar', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'community_denomination' AND p.lookup_code = 'digambar' WHERE c.category_code = 'caste_subcaste'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-mh_pune', 'Pune', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-MH' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-mh_mumbai', 'Mumbai', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-MH' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-mh_thane', 'Thane', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-MH' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-mh_navi_mumbai', 'Navi Mumbai', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-MH' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-mh_nagpur', 'Nagpur', p.id, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-MH' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-mh_nashik', 'Nashik', p.id, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-MH' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-mh_chhatrapati_sambhajinagar_aurangabad', 'Chhatrapati Sambhajinagar (Aurangabad)', p.id, 7, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-MH' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-mh_kolhapur', 'Kolhapur', p.id, 8, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-MH' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-mh_solapur', 'Solapur', p.id, 9, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-MH' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-mh_satara', 'Satara', p.id, 10, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-MH' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-mh_sangli', 'Sangli', p.id, 11, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-MH' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-mh_ahmednagar', 'Ahmednagar', p.id, 12, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-MH' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-mh_jalgaon', 'Jalgaon', p.id, 13, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-MH' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-mh_amravati', 'Amravati', p.id, 14, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-MH' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-mh_ratnagiri', 'Ratnagiri', p.id, 15, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-MH' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-ka_bengaluru', 'Bengaluru', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-KA' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-ka_mysuru', 'Mysuru', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-KA' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-ka_mangaluru', 'Mangaluru', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-KA' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-ka_hubballi_dharwad', 'Hubballi-Dharwad', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-KA' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-ka_belagavi', 'Belagavi', p.id, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-KA' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-ka_udupi', 'Udupi', p.id, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-KA' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-ka_shivamogga', 'Shivamogga', p.id, 7, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-KA' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-dl_new_delhi', 'New Delhi', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-DL' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-dl_delhi', 'Delhi', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-DL' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-gj_ahmedabad', 'Ahmedabad', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-GJ' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-gj_surat', 'Surat', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-GJ' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-gj_vadodara', 'Vadodara', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-GJ' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-gj_rajkot', 'Rajkot', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-GJ' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-gj_gandhinagar', 'Gandhinagar', p.id, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-GJ' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-gj_bhavnagar', 'Bhavnagar', p.id, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-GJ' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-gj_jamnagar', 'Jamnagar', p.id, 7, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-GJ' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-gj_anand', 'Anand', p.id, 8, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-GJ' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-tn_chennai', 'Chennai', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-TN' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-tn_coimbatore', 'Coimbatore', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-TN' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-tn_madurai', 'Madurai', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-TN' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-tn_tiruchirappalli', 'Tiruchirappalli', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-TN' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-tn_salem', 'Salem', p.id, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-TN' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-tn_vellore', 'Vellore', p.id, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-TN' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-tn_erode', 'Erode', p.id, 7, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-TN' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-tg_hyderabad', 'Hyderabad', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-TG' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-tg_secunderabad', 'Secunderabad', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-TG' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-tg_warangal', 'Warangal', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-TG' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-tg_nizamabad', 'Nizamabad', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-TG' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-tg_karimnagar', 'Karimnagar', p.id, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-TG' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-wb_kolkata', 'Kolkata', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-WB' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-wb_howrah', 'Howrah', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-WB' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-wb_durgapur', 'Durgapur', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-WB' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-wb_siliguri', 'Siliguri', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-WB' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-wb_asansol', 'Asansol', p.id, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-WB' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-up_lucknow', 'Lucknow', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-UP' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-up_noida', 'Noida', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-UP' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-up_ghaziabad', 'Ghaziabad', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-UP' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-up_kanpur', 'Kanpur', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-UP' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-up_varanasi', 'Varanasi', p.id, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-UP' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-up_prayagraj', 'Prayagraj', p.id, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-UP' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-up_agra', 'Agra', p.id, 7, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-UP' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-up_meerut', 'Meerut', p.id, 8, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-UP' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-rj_jaipur', 'Jaipur', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-RJ' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-rj_jodhpur', 'Jodhpur', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-RJ' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-rj_udaipur', 'Udaipur', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-RJ' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-rj_kota', 'Kota', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-RJ' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-rj_ajmer', 'Ajmer', p.id, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-RJ' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-rj_bikaner', 'Bikaner', p.id, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-RJ' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-kl_kochi', 'Kochi', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-KL' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-kl_thiruvananthapuram', 'Thiruvananthapuram', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-KL' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-kl_kozhikode', 'Kozhikode', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-KL' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-kl_thrissur', 'Thrissur', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-KL' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-kl_kottayam', 'Kottayam', p.id, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-KL' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-mp_indore', 'Indore', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-MP' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-mp_bhopal', 'Bhopal', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-MP' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-mp_gwalior', 'Gwalior', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-MP' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-mp_jabalpur', 'Jabalpur', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-MP' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-mp_ujjain', 'Ujjain', p.id, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-MP' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-pb_ludhiana', 'Ludhiana', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-PB' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-pb_amritsar', 'Amritsar', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-PB' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-pb_jalandhar', 'Jalandhar', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-PB' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-pb_patiala', 'Patiala', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-PB' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-pb_mohali', 'Mohali', p.id, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-PB' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-hr_gurugram', 'Gurugram', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-HR' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-hr_faridabad', 'Faridabad', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-HR' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-hr_panchkula', 'Panchkula', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-HR' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-hr_panipat', 'Panipat', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-HR' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-hr_karnal', 'Karnal', p.id, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-HR' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-ap_visakhapatnam', 'Visakhapatnam', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-AP' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-ap_vijayawada', 'Vijayawada', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-AP' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-ap_guntur', 'Guntur', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-AP' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-ap_tirupati', 'Tirupati', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-AP' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-ap_kakinada', 'Kakinada', p.id, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-AP' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-ga_panaji', 'Panaji', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-GA' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-ga_margao', 'Margao', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-GA' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-ga_mapusa', 'Mapusa', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-GA' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-ga_vasco_da_gama', 'Vasco da Gama', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-GA' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-br_patna', 'Patna', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-BR' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-br_gaya', 'Gaya', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-BR' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-br_muzaffarpur', 'Muzaffarpur', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-BR' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-br_bhagalpur', 'Bhagalpur', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-BR' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-or_bhubaneswar', 'Bhubaneswar', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-OR' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-or_cuttack', 'Cuttack', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-OR' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-or_rourkela', 'Rourkela', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-OR' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-or_puri', 'Puri', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-OR' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-as_guwahati', 'Guwahati', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-AS' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-as_dibrugarh', 'Dibrugarh', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-AS' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-as_silchar', 'Silchar', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-AS' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-as_jorhat', 'Jorhat', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-AS' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-jh_ranchi', 'Ranchi', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-JH' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-jh_jamshedpur', 'Jamshedpur', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-JH' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-jh_dhanbad', 'Dhanbad', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-JH' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-jh_bokaro', 'Bokaro', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-JH' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-ct_raipur', 'Raipur', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-CT' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-ct_bilaspur', 'Bilaspur', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-CT' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-ct_durg', 'Durg', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-CT' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-ct_bhilai', 'Bhilai', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-CT' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-ut_dehradun', 'Dehradun', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-UT' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-ut_haridwar', 'Haridwar', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-UT' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-ut_haldwani', 'Haldwani', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-UT' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-ut_nainital', 'Nainital', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-UT' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-hp_shimla', 'Shimla', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-HP' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-hp_dharamshala', 'Dharamshala', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-HP' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-hp_solan', 'Solan', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-HP' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-hp_mandi', 'Mandi', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-HP' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-ch_chandigarh', 'Chandigarh', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-CH' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-jk_srinagar', 'Srinagar', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-JK' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-jk_jammu', 'Jammu', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-JK' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-la_leh', 'Leh', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-LA' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-la_kargil', 'Kargil', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-LA' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-py_puducherry', 'Puducherry', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-PY' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-ar_itanagar', 'Itanagar', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-AR' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-mn_imphal', 'Imphal', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-MN' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-ml_shillong', 'Shillong', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-ML' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-mz_aizawl', 'Aizawl', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-MZ' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-nl_kohima', 'Kohima', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-NL' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-nl_dimapur', 'Dimapur', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-NL' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-sk_gangtok', 'Gangtok', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-SK' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-tr_agartala', 'Agartala', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-TR' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-an_port_blair', 'Port Blair', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-AN' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-dn_silvassa', 'Silvassa', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-DN' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-dn_daman', 'Daman', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-DN' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'in-ld_kavaratti', 'Kavaratti', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'IN-LD' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-ca_san_francisco', 'San Francisco', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-CA' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-ca_san_jose', 'San Jose', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-CA' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-ca_los_angeles', 'Los Angeles', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-CA' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-ca_san_diego', 'San Diego', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-CA' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-ca_sacramento', 'Sacramento', p.id, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-CA' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-tx_dallas', 'Dallas', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-TX' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-tx_austin', 'Austin', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-TX' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-tx_houston', 'Houston', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-TX' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-tx_san_antonio', 'San Antonio', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-TX' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-ny_new_york_city', 'New York City', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-NY' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-ny_buffalo', 'Buffalo', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-NY' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-ny_albany', 'Albany', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-NY' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-nj_jersey_city', 'Jersey City', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-NJ' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-nj_edison', 'Edison', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-NJ' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-nj_princeton', 'Princeton', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-NJ' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-nj_newark', 'Newark', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-NJ' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-wa_seattle', 'Seattle', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-WA' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-wa_bellevue', 'Bellevue', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-WA' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-wa_redmond', 'Redmond', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-WA' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-il_chicago', 'Chicago', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-IL' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-il_naperville', 'Naperville', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-IL' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-ma_boston', 'Boston', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-MA' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-ma_cambridge', 'Cambridge', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-MA' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-ga_atlanta', 'Atlanta', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-GA' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-va_arlington', 'Arlington', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-VA' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-va_reston', 'Reston', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-VA' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-va_richmond', 'Richmond', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-VA' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-fl_miami', 'Miami', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-FL' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-fl_orlando', 'Orlando', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-FL' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-fl_tampa', 'Tampa', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-FL' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-nc_charlotte', 'Charlotte', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-NC' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-nc_raleigh', 'Raleigh', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-NC' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-pa_philadelphia', 'Philadelphia', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-PA' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-pa_pittsburgh', 'Pittsburgh', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-PA' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-mi_detroit', 'Detroit', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-MI' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-mi_ann_arbor', 'Ann Arbor', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-MI' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-oh_columbus', 'Columbus', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-OH' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-oh_cleveland', 'Cleveland', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-OH' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'us-oh_cincinnati', 'Cincinnati', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'US-OH' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'gb-eng_london', 'London', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'GB-ENG' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'gb-eng_manchester', 'Manchester', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'GB-ENG' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'gb-eng_birmingham', 'Birmingham', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'GB-ENG' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'gb-eng_leeds', 'Leeds', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'GB-ENG' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'gb-eng_bristol', 'Bristol', p.id, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'GB-ENG' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'gb-eng_reading', 'Reading', p.id, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'GB-ENG' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'gb-sct_edinburgh', 'Edinburgh', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'GB-SCT' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'gb-sct_glasgow', 'Glasgow', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'GB-SCT' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'gb-wls_cardiff', 'Cardiff', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'GB-WLS' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'gb-nir_belfast', 'Belfast', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'GB-NIR' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'ca-on_toronto', 'Toronto', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'CA-ON' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'ca-on_mississauga', 'Mississauga', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'CA-ON' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'ca-on_brampton', 'Brampton', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'CA-ON' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'ca-on_ottawa', 'Ottawa', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'CA-ON' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'ca-on_waterloo', 'Waterloo', p.id, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'CA-ON' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'ca-bc_vancouver', 'Vancouver', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'CA-BC' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'ca-bc_surrey', 'Surrey', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'CA-BC' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'ca-bc_victoria', 'Victoria', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'CA-BC' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'ca-ab_calgary', 'Calgary', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'CA-AB' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'ca-ab_edmonton', 'Edmonton', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'CA-AB' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'ca-qc_montreal', 'Montreal', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'CA-QC' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'ca-mb_winnipeg', 'Winnipeg', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'CA-MB' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'ca-ns_halifax', 'Halifax', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'CA-NS' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'au-nsw_sydney', 'Sydney', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'AU-NSW' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'au-nsw_parramatta', 'Parramatta', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'AU-NSW' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'au-nsw_newcastle', 'Newcastle', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'AU-NSW' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'au-vic_melbourne', 'Melbourne', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'AU-VIC' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'au-vic_geelong', 'Geelong', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'AU-VIC' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'au-qld_brisbane', 'Brisbane', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'AU-QLD' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'au-qld_gold_coast', 'Gold Coast', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'AU-QLD' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'au-wa_perth', 'Perth', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'AU-WA' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'au-sa_adelaide', 'Adelaide', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'AU-SA' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'au-act_canberra', 'Canberra', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'AU-ACT' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'ae-du_dubai', 'Dubai', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'AE-DU' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'ae-az_abu_dhabi', 'Abu Dhabi', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'AE-AZ' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'ae-sh_sharjah', 'Sharjah', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'AE-SH' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'ae-aj_ajman', 'Ajman', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'AE-AJ' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'sg-01_singapore', 'Singapore', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'SG-01' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'de-be_berlin', 'Berlin', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'DE-BE' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'de-by_munich', 'Munich', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'DE-BY' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'de-he_frankfurt', 'Frankfurt', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'DE-HE' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'de-nw_d_sseldorf', 'Düsseldorf', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'DE-NW' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'de-nw_cologne', 'Cologne', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'DE-NW' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'de-bw_stuttgart', 'Stuttgart', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'DE-BW' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'nz-auk_auckland', 'Auckland', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'NZ-AUK' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'nz-wgn_wellington', 'Wellington', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'NZ-WGN' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'city_town', 'nz-can_christchurch', 'Christchurch', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'state_province' AND p.lookup_code = 'NZ-CAN' WHERE c.category_code = 'city_town'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'degree_qualification', 'ba', 'BA', p.id, 1, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'education_stream' AND p.lookup_code = 'arts' WHERE c.category_code = 'degree_qualification'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'degree_qualification', 'bsc', 'BSc', p.id, 2, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'education_stream' AND p.lookup_code = 'science' WHERE c.category_code = 'degree_qualification'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'degree_qualification', 'bcom', 'BCom', p.id, 3, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'education_stream' AND p.lookup_code = 'commerce' WHERE c.category_code = 'degree_qualification'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'degree_qualification', 'be_btech', 'BE/BTech', p.id, 4, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'education_stream' AND p.lookup_code = 'engineering' WHERE c.category_code = 'degree_qualification'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'degree_qualification', 'bca', 'BCA', p.id, 5, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'education_stream' AND p.lookup_code = 'it_computer_science' WHERE c.category_code = 'degree_qualification'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'degree_qualification', 'bba', 'BBA', p.id, 6, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'education_stream' AND p.lookup_code = 'management' WHERE c.category_code = 'degree_qualification'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'degree_qualification', 'ma', 'MA', p.id, 7, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'education_stream' AND p.lookup_code = 'arts' WHERE c.category_code = 'degree_qualification'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'degree_qualification', 'msc', 'MSc', p.id, 8, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'education_stream' AND p.lookup_code = 'science' WHERE c.category_code = 'degree_qualification'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'degree_qualification', 'mcom', 'MCom', p.id, 9, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'education_stream' AND p.lookup_code = 'commerce' WHERE c.category_code = 'degree_qualification'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'degree_qualification', 'me_mtech', 'ME/MTech', p.id, 10, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'education_stream' AND p.lookup_code = 'engineering' WHERE c.category_code = 'degree_qualification'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'degree_qualification', 'mca', 'MCA', p.id, 11, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'education_stream' AND p.lookup_code = 'it_computer_science' WHERE c.category_code = 'degree_qualification'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'degree_qualification', 'mba', 'MBA', p.id, 12, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'education_stream' AND p.lookup_code = 'management' WHERE c.category_code = 'degree_qualification'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'degree_qualification', 'mbbs', 'MBBS', p.id, 13, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'education_stream' AND p.lookup_code = 'medicine' WHERE c.category_code = 'degree_qualification'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'degree_qualification', 'md', 'MD', p.id, 14, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'education_stream' AND p.lookup_code = 'medicine' WHERE c.category_code = 'degree_qualification'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'degree_qualification', 'llb', 'LLB', p.id, 15, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'education_stream' AND p.lookup_code = 'law' WHERE c.category_code = 'degree_qualification'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'degree_qualification', 'llm', 'LLM', p.id, 16, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'education_stream' AND p.lookup_code = 'law' WHERE c.category_code = 'degree_qualification'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'degree_qualification', 'phd', 'PhD', p.id, 17, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'education_stream' AND p.lookup_code = 'science' WHERE c.category_code = 'degree_qualification'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;
INSERT INTO public.lookup_values (category_id, category_code, lookup_code, display_value, parent_lookup_id, display_order, is_active, is_system, metadata)
SELECT c.id, 'degree_qualification', 'diploma', 'Diploma', p.id, 18, TRUE, FALSE, '{}'::jsonb FROM public.lookup_categories c JOIN public.lookup_values p ON p.category_code = 'education_stream' AND p.lookup_code = 'engineering' WHERE c.category_code = 'degree_qualification'
ON CONFLICT (category_code, lookup_code) DO UPDATE SET parent_lookup_id = EXCLUDED.parent_lookup_id, display_order = EXCLUDED.display_order, metadata = EXCLUDED.metadata;

COMMIT;
