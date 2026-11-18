import { describe, it, expect } from 'vitest';
import { categoriesService } from '../web/src/services/categoriesService';
import { INITIAL_DYNAMIC_CATEGORIES, MASTER_RATE_UNITS } from '../shared/constants/categories';

describe('SMART KAAM - Dynamic Category & Skill Management (Section 5)', () => {
  it('loads initial dynamic categories properly', () => {
    const categories = categoriesService.getAllCategories();
    expect(categories.length).toBeGreaterThanOrEqual(INITIAL_DYNAMIC_CATEGORIES.length);
    
    const masonry = categoriesService.getCategoryById('masonry');
    expect(masonry).toBeDefined();
    expect(masonry?.skills.length).toBeGreaterThan(0);
  });

  it('allows Super Admin to add a brand new category dynamically without code change', () => {
    const testCatId = 'solar_installation_' + Date.now();
    const newCat = categoriesService.addCategory({
      id: testCatId,
      nameEn: 'Solar & Green Energy',
      nameHi: 'सोलर व हरित ऊर्जा',
      descriptionEn: 'Rooftop solar panels, inverters and off-grid setup',
      descriptionHi: 'छत पर सोलर पैनल, इन्वर्टर व वायरिंग',
      icon: 'Zap'
    });

    expect(newCat).toBeDefined();
    expect(newCat.id).toBe(testCatId);
    expect(newCat.isActive).toBe(true);

    const retrieved = categoriesService.getCategoryById(testCatId);
    expect(retrieved).toBeDefined();
    expect(retrieved?.nameEn).toBe('Solar & Green Energy');
  });

  it('allows Super Admin to dynamically add a skill under a category', () => {
    const testCatId = 'solar_installation_test';
    categoriesService.addCategory({
      id: testCatId,
      nameEn: 'Solar',
      nameHi: 'सोलर',
      descriptionEn: 'Solar Work',
      descriptionHi: 'सोलर कार्य',
      icon: 'Zap'
    });

    const newSkill = categoriesService.addSkillToCategory(testCatId, {
      id: 'solar_panel_fitting',
      nameEn: 'Rooftop Solar Panel Mounting',
      nameHi: 'छत पर सोलर पैनल माउंटिंग',
      defaultUnit: 'PER_PIECE',
      allowedUnits: ['PER_PIECE', 'PER_PROJECT'],
      suggestedRateMin: 500,
      suggestedRateMax: 1200,
      isPopular: true
    });

    expect(newSkill).toBeDefined();
    expect(newSkill.suggestedRateMin).toBe(500);

    const activeSkills = categoriesService.getAllActiveSkills();
    const found = activeSkills.find(s => s.id === 'solar_panel_fitting');
    expect(found).toBeDefined();
    expect(found?.nameEn).toBe('Rooftop Solar Panel Mounting');
  });

  it('allows toggling skill active state dynamically', () => {
    categoriesService.toggleSkillActive('masonry', 'brick_work', false);
    const cat = categoriesService.getCategoryById('masonry');
    const skill = cat?.skills.find(s => s.id === 'brick_work');
    expect(skill?.isActive).toBe(false);

    // Re-enable
    categoriesService.toggleSkillActive('masonry', 'brick_work', true);
    expect(cat?.skills.find(s => s.id === 'brick_work')?.isActive).toBe(true);
  });

  it('allows Super Admin to update an existing category details', () => {
    const updated = categoriesService.updateCategory('masonry', {
      nameEn: 'Masonry & Concrete Works',
      nameHi: 'राजमिस्त्री व कंक्रीट निर्माण'
    });

    expect(updated.nameEn).toBe('Masonry & Concrete Works');
    expect(updated.nameHi).toBe('राजमिस्त्री व कंक्रीट निर्माण');

    const cat = categoriesService.getCategoryById('masonry');
    expect(cat?.nameEn).toBe('Masonry & Concrete Works');
  });

  it('allows Super Admin to update an existing skill rates and unit', () => {
    const updatedSkill = categoriesService.updateSkill('masonry', 'brick_work', {
      suggestedRateMin: 950,
      suggestedRateMax: 1300,
      defaultUnit: 'PER_DAY'
    });

    expect(updatedSkill.suggestedRateMin).toBe(950);
    expect(updatedSkill.suggestedRateMax).toBe(1300);

    const cat = categoriesService.getCategoryById('masonry');
    const skill = cat?.skills.find((s) => s.id === 'brick_work');
    expect(skill?.suggestedRateMin).toBe(950);
  });

  it('allows Super Admin to delete a category', () => {
    const tempId = 'temp_del_cat_' + Date.now();
    categoriesService.addCategory({
      id: tempId,
      nameEn: 'Temp Cat',
      nameHi: 'अस्थायी श्रेणी',
      descriptionEn: 'To be deleted',
      descriptionHi: 'हटाने हेतु',
      icon: 'Hammer'
    });

    expect(categoriesService.getCategoryById(tempId)).toBeDefined();
    categoriesService.deleteCategory(tempId);
    expect(categoriesService.getCategoryById(tempId)).toBeUndefined();
  });
});

