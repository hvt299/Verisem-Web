import { localized } from '@/lib/i18n-label';

// Labels are read from locales/*/common.json (common.options.*) at access time; the Vietnamese text is the fallback.

export const INDUSTRIES = [
    localized({ value: 'sales' }, 'common.options.industries.sales', 'Kinh doanh/Bán hàng'),
    localized({ value: 'marketing' }, 'common.options.industries.marketing', 'Marketing/PR/Quảng cáo'),
    localized({ value: 'customer_service' }, 'common.options.industries.customer_service', 'Chăm sóc khách hàng/Vận hành'),
    localized({ value: 'hr_admin_legal' }, 'common.options.industries.hr_admin_legal', 'Nhân sự/Hành chính/Pháp chế'),
    localized({ value: 'it' }, 'common.options.industries.it', 'Công nghệ Thông tin'),
    localized({ value: 'labor' }, 'common.options.industries.labor', 'Lao động phổ thông'),
    localized({ value: 'finance' }, 'common.options.industries.finance', 'Tài chính/Ngân hàng/Bảo hiểm'),
    localized({ value: 'realestate' }, 'common.options.industries.realestate', 'Bất động sản'),
    localized({ value: 'construction' }, 'common.options.industries.construction', 'Xây dựng'),
    localized({ value: 'accounting' }, 'common.options.industries.accounting', 'Kế toán/Kiểm toán/Thuế'),
    localized({ value: 'manufacturing' }, 'common.options.industries.manufacturing', 'Sản xuất'),
    localized({ value: 'education' }, 'common.options.industries.education', 'Giáo dục/Đào tạo'),
    localized({ value: 'retail_lifestyle' }, 'common.options.industries.retail_lifestyle', 'Bán lẻ/Dịch vụ đời sống'),
    localized({ value: 'media_publishing' }, 'common.options.industries.media_publishing', 'Phim/Truyền hình/Báo chí/Xuất bản'),
    localized({ value: 'electronics_telecom' }, 'common.options.industries.electronics_telecom', 'Điện/Điện tử/Viễn thông'),
    localized({ value: 'logistics' }, 'common.options.industries.logistics', 'Logistics/Thu mua/Kho/Vận tải'),
    localized({ value: 'consulting' }, 'common.options.industries.consulting', 'Tư vấn chuyên môn'),
    localized({ value: 'healthcare' }, 'common.options.industries.healthcare', 'Dược/Y tế/Sức khoẻ/Công nghệ sinh học'),
    localized({ value: 'design' }, 'common.options.industries.design', 'Thiết kế'),
    localized({ value: 'hospitality' }, 'common.options.industries.hospitality', 'Nhà hàng/Khách sạn/Du lịch'),
    localized({ value: 'energy_agriculture' }, 'common.options.industries.energy_agriculture', 'Năng lượng/Môi trường/Nông nghiệp'),
    localized({ value: 'driver' }, 'common.options.industries.driver', 'Tài xế'),
    localized({ value: 'translation' }, 'common.options.industries.translation', 'Biên phiên dịch'),
    localized({ value: 'law' }, 'common.options.industries.law', 'Luật'),
    localized({ value: 'other' }, 'common.options.industries.other', 'Nhóm nghề khác')
];

export const JOB_LEVELS = [
    localized({ value: 'Intern' }, 'common.options.job_levels.Intern', 'Thực tập sinh (Intern)'),
    localized({ value: 'Fresher' }, 'common.options.job_levels.Fresher', 'Mới tốt nghiệp (Fresher)'),
    localized({ value: 'Junior' }, 'common.options.job_levels.Junior', 'Nhân viên (Junior)'),
    localized({ value: 'Middle' }, 'common.options.job_levels.Middle', 'Chuyên viên (Middle)'),
    localized({ value: 'Senior' }, 'common.options.job_levels.Senior', 'Chuyên viên cao cấp (Senior)'),
    localized({ value: 'Lead' }, 'common.options.job_levels.Lead', 'Trưởng nhóm (Lead)'),
    localized({ value: 'Manager' }, 'common.options.job_levels.Manager', 'Quản lý (Manager)'),
    localized({ value: 'Director' }, 'common.options.job_levels.Director', 'Giám đốc (Director)'),
    localized({ value: 'Executive' }, 'common.options.job_levels.Executive', 'Điều hành cấp cao (C-Level)')
];

export const EMPLOYMENT_TYPES = [
    localized({ value: 'Full-time' }, 'common.options.employment_types.Full-time', 'Toàn thời gian (Full-time)'),
    localized({ value: 'Part-time' }, 'common.options.employment_types.Part-time', 'Bán thời gian (Part-time)'),
    localized({ value: 'Contract' }, 'common.options.employment_types.Contract', 'Hợp đồng (Contract)'),
    localized({ value: 'Freelance' }, 'common.options.employment_types.Freelance', 'Tự do (Freelance)'),
    localized({ value: 'Internship' }, 'common.options.employment_types.Internship', 'Thực tập (Internship)'),
    localized({ value: 'Temporary' }, 'common.options.employment_types.Temporary', 'Thời vụ (Temporary)')
];

export const WORK_MODES = [
    localized({ value: 'Office' }, 'common.options.work_modes.Office', 'Làm tại văn phòng'),
    localized({ value: 'Hybrid' }, 'common.options.work_modes.Hybrid', 'Kết hợp (Hybrid)'),
    localized({ value: 'Remote' }, 'common.options.work_modes.Remote', 'Làm từ xa (Remote)')
];

export const SALARY_RANGES = [
    localized({ value: '' }, 'common.options.salary_ranges.all', 'Tất cả mức lương'),
    localized({ value: 'negotiable' }, 'common.options.salary_ranges.negotiable', 'Thỏa thuận'),
    localized({ value: '0-10000000' }, 'common.options.salary_ranges.under_10m', 'Dưới 10 triệu'),
    localized({ value: '10000000-15000000' }, 'common.options.salary_ranges.10_15m', '10 - 15 triệu'),
    localized({ value: '15000000-20000000' }, 'common.options.salary_ranges.15_20m', '15 - 20 triệu'),
    localized({ value: '20000000-30000000' }, 'common.options.salary_ranges.20_30m', '20 - 30 triệu'),
    localized({ value: '30000000-50000000' }, 'common.options.salary_ranges.30_50m', '30 - 50 triệu'),
    localized({ value: '50000000-70000000' }, 'common.options.salary_ranges.50_70m', '50 - 70 triệu'),
    localized({ value: '70000000-100000000' }, 'common.options.salary_ranges.70_100m', '70 - 100 triệu'),
    localized({ value: '100000000-999999999' }, 'common.options.salary_ranges.over_100m', 'Trên 100 triệu')
];

export const EXPERIENCE_RANGES = [
    localized({ value: '' }, 'common.options.experience_ranges.all', 'Tất cả kinh nghiệm'),
    localized({ value: 'none' }, 'common.options.experience_ranges.none', 'Không yêu cầu'),
    localized({ value: 'intern' }, 'common.options.experience_ranges.intern', 'Thực tập sinh (Intern)'),
    localized({ value: 'fresher' }, 'common.options.experience_ranges.fresher', 'Mới tốt nghiệp (Fresher)'),
    localized({ value: '0-1' }, 'common.options.experience_ranges.under_1', 'Dưới 1 năm'),
    localized({ value: '1-2' }, 'common.options.experience_ranges.1_2', '1 - 2 năm'),
    localized({ value: '2-3' }, 'common.options.experience_ranges.2_3', '2 - 3 năm'),
    localized({ value: '3-5' }, 'common.options.experience_ranges.3_5', '3 - 5 năm'),
    localized({ value: '5-7' }, 'common.options.experience_ranges.5_7', '5 - 7 năm'),
    localized({ value: '7-99' }, 'common.options.experience_ranges.over_7', 'Trên 7 năm')
];

export const EDUCATION_LEVELS = [
    localized({ value: 'Không yêu cầu' }, 'common.options.education.none', 'Không yêu cầu tối thiểu'),
    localized({ value: 'Trung cấp' }, 'common.options.education.vocational', 'Trung cấp trở lên'),
    localized({ value: 'Cao đẳng' }, 'common.options.education.college', 'Cao đẳng trở lên'),
    localized({ value: 'Cử nhân' }, 'common.options.education.bachelor', 'Cử nhân / Đại học trở lên'),
    localized({ value: 'Thạc sĩ' }, 'common.options.education.master', 'Thạc sĩ trở lên')
];

export const GENDER_OPTIONS = [
    localized({ value: 'Không yêu cầu' }, 'common.options.gender.any', 'Không yêu cầu'),
    localized({ value: 'Nam' }, 'common.options.gender.male', 'Nam'),
    localized({ value: 'Nữ' }, 'common.options.gender.female', 'Nữ')
];

const BUSINESS = ['sales', 'marketing', 'customer_service', 'retail_lifestyle', 'logistics'];
const TECH = ['it', 'electronics_telecom', 'manufacturing', 'construction', 'energy_agriculture'];

export const GROUPED_INDUSTRIES = [
    localized({ options: INDUSTRIES.filter(i => BUSINESS.includes(i.value)) }, 'common.options.industry_groups.business', 'Khối Kinh doanh & Vận hành'),
    localized({ options: INDUSTRIES.filter(i => TECH.includes(i.value)) }, 'common.options.industry_groups.tech', 'Khối Kỹ thuật & Công nghệ'),
    localized({ options: INDUSTRIES.filter(i => !BUSINESS.includes(i.value) && !TECH.includes(i.value)) }, 'common.options.industry_groups.professional', 'Khối Chuyên môn & Khác')
];
