export interface User {
	id: number;
	login: string;
	email: string;
	image: string;
	displayname: string;
	level: number;
	correction_point: number;
	wallet: number;
	cursus_users: CursusUser[];
	projects_users: ProjectUser[];
}

export interface Skill {
	id: number;
	name: string;
	level: number;
}

export interface Project {
	id: number;
	name: string;
	slug: string;
	created_at: string;
	updated_at: string;
}

export interface ProjectUser {
	id: number;
	project: Project;
	current_team_id: number | null;
	cursus_ids: number[];
	final_mark: number | null;
	marked: boolean;
	marked_at: string | null;
	occurrence: number;
	retriable_at: string | null;
	status: string;
	"validated?": boolean | null;
	created_at: string;
	updated_at: string;
}

export interface CursusUser {
	id: number;
	cursus_id: number;
	user_id: number;
	begin_at: string;
	end_at: string | null;
	blackholed_at: string | null;
	grade: string;
	level: number;
	has_coalition: boolean;
	created_at: string;
	updated_at: string;
	skills: Skill[];
}

export const USER_FIELDS =
	"id,login,email,image,displayname,correction_point,wallet,cursus_users{level,grade}";

export const PROJECTS_FIELDS =
	"cursus_users{id,level,grade,end_at,skills{id,name,level}},projects_users{id,project{id,name,slug},final_mark,marked,marked_at,status,validated?,updated_at}";
