alter table lesson_log.course_items drop constraint course_items_kind_check;
alter table lesson_log.course_items add constraint course_items_kind_check check (kind in ('lesson', 'reference', 'week', 'drill'));
