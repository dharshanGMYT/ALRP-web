-- Run once in Supabase > SQL Editor
create table admins(user_id uuid primary key references auth.users on delete cascade);
create function is_admin() returns boolean language sql stable security definer set search_path=public as $$select exists(select 1 from admins where user_id=auth.uid())$$;
create table staff(id bigint generated always as identity primary key,name text not null check(length(name) between 1 and 60),discord_id text,role text not null check(role in('Owner','Co-Owner','Head Admin','Admin','Moderator','Support Team')),photo text,active boolean not null default true,position int not null default 0);
create table rules(id bigint generated always as identity primary key,kind text not null check(kind in('discord','roleplay')),position int not null default 0,title text not null,items text not null default '');
create table announcements(id bigint generated always as identity primary key,title text not null,description text not null default '',publish_date date not null default current_date,published boolean not null default false,highlight boolean not null default false);
create table settings(id int primary key check(id=1),data jsonb not null default '{}');
insert into settings values(1,'{}');

alter table admins enable row level security;
alter table staff enable row level security;
alter table rules enable row level security;
alter table announcements enable row level security;
alter table settings enable row level security;
create policy a on staff for all to authenticated using(is_admin()) with check(is_admin());
create policy a on rules for all to authenticated using(is_admin()) with check(is_admin());
create policy a on announcements for all to authenticated using(is_admin()) with check(is_admin());
create policy a on settings for all to authenticated using(is_admin()) with check(is_admin());
create policy r on rules for select using(true);
create policy r on settings for select using(true);
create policy r on announcements for select using(published and publish_date<=current_date);
grant select on rules,settings,announcements to anon;
grant select,insert,update,delete on staff,rules,announcements,settings to authenticated;

-- Public staff list. Discord IDs are only returned when the admin enables show_ids.
create function public_staff() returns table(name text,role text,photo text,active boolean,discord_id text) language sql stable security definer set search_path=public as $$
select s.name,s.role,s.photo,s.active,case when (select (data->>'show_ids')::boolean from settings where id=1) then s.discord_id end from staff s order by s.position,s.id$$;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('staff','staff',true,2000000,'{image/png,image/jpeg,image/webp}');
create policy staff_upload on storage.objects for insert to authenticated with check(bucket_id='staff' and public.is_admin());

insert into rules(kind,position,title,items) values
('discord',1,'RESPECT EVERYONE',E'Respect all members and staff.\nNo toxicity, harassment, bullying or hate speech.\nNo personal attacks or discrimination.'),
('discord',2,'NO SPAM',E'No unnecessary messages or repeated mentions.\nNo spam in text or voice channels.\nAvoid excessive emojis and capital letters.'),
('discord',3,'NO ADVERTISING',E'No promoting other servers or communities.\nNo sharing unauthorized invite links.\nNo self-promotion without permission.'),
('discord',4,'VOICE CHANNEL RULES',E'No mic spam or soundboard abuse.\nAvoid background noise.\nDo not interrupt ongoing conversations.\nRespect everyone in voice channels.'),
('discord',5,'ROLEPLAY COMMUNITY',E'Follow all official server rules.\nNo exploiting or encouraging rule-breaking.\nKeep OOC and IC conversations separate.\nRespect the roleplay experience of others.'),
('discord',6,'STAFF RESPECT',E'Follow instructions from authorized staff.\nDo not argue or disrespect staff publicly.\nReport issues through the proper channels.\nNever misuse staff permissions.'),
('discord',7,'PRIVACY & SECURITY',E'No sharing personal information.\nNo leaking private conversations.\nNo malicious links or suspicious files.\nNo impersonation of members or staff.'),
('discord',8,'REPORTS & COMPLAINTS',E'Use the appropriate ticket channels.\nProvide valid proof when reporting.\nDo not make false reports.\nAllow staff time to investigate.'),
('discord',9,'CONSEQUENCES',E'Verbal Warning\nOfficial Warning\nTemporary Mute\nTemporary Ban\nPermanent Ban.'),
('roleplay',1,'GENERAL RULES',E'Respect everyone.\nNo cheating or exploiting.\nNo toxic behaviour or harassment.\nFollow all staff instructions.'),
('roleplay',2,'ROLEPLAY RULES',E'No RDM (Random Deathmatch).\nNo VDM (Vehicle Deathmatch).\nNo Metagaming.\nNo Powergaming.\nNo Fail RP.\nFollow Fear RP.\nNo Combat Logging.\nNo Revenge Killing.\nValue your character''s life.\nNo breaking RP without a valid reason.'),
('roleplay',3,'PUNISHMENTS',E'Breaking rules may result in warnings or bans.');
