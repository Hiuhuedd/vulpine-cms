'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { signOut } from 'firebase/auth';
import { 
  collection, doc, getDoc, getDocs, setDoc, 
  updateDoc, deleteDoc, onSnapshot 
} from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { 
  BrandingSettings, SectionData, ProjectData, 
  TeamMemberData, TestimonialData 
} from '@/types/cms';
import { 
  Layers, Palette, Briefcase, Users, MessageSquare, 
  Image as ImageIcon, Eye, LogOut, Plus, Trash, 
  Edit, Save, Upload, Copy, Check, CheckSquare, X, Menu, Phone, LayoutPanelTop 
} from 'lucide-react';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'visibility' | 'sections' | 'branding' | 'projects' | 'team' | 'testimonials' | 'images' | 'contact' | 'banners'>('visibility');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [branding, setBranding] = useState<BrandingSettings | null>(null);
  const [sections, setSections] = useState<{ [id: string]: SectionData }>({});
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [team, setTeam] = useState<TeamMemberData[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialData[]>([]);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  
  const [loading, setLoading] = useState(true);

  // Real-time listener for settings & sections
  useEffect(() => {
    setLoading(true);
    
    // 1. Branding listener
    const brandRef = doc(db, 'settings', 'branding');
    const unsubBrand = onSnapshot(brandRef, (snap) => {
      if (snap.exists()) setBranding(snap.data() as BrandingSettings);
    });

    // 2. Sections listener
    const sectionsRef = collection(db, 'sections');
    const unsubSections = onSnapshot(sectionsRef, (snap) => {
      const data: { [id: string]: SectionData } = {};
      snap.forEach((doc) => {
        data[doc.id] = { ...doc.data(), sectionId: doc.id } as SectionData;
      });
      setSections(data);
    });

    // 3. Projects
    const fetchProjects = async () => {
      const snap = await getDocs(collection(db, 'projects'));
      const list: ProjectData[] = [];
      snap.forEach((doc) => list.push(doc.data() as ProjectData));
      setProjects(list);
    };
    fetchProjects();

    // 4. Team — real-time listener
    const teamRef = collection(db, 'team');
    const unsubTeam = onSnapshot(teamRef, (snap) => {
      const list: TeamMemberData[] = [];
      snap.forEach((d) => list.push({ ...d.data(), id: d.id } as TeamMemberData));
      setTeam(list);
    });

    // 5. Testimonials
    const fetchTestimonials = async () => {
      const snap = await getDocs(collection(db, 'testimonials'));
      const list: TestimonialData[] = [];
      snap.forEach((doc) => list.push(doc.data() as TestimonialData));
      setTestimonials(list);
      setLoading(false);
    };
    fetchTestimonials();

    return () => {
      unsubBrand();
      unsubSections();
      unsubTeam();
    };
  }, []);

  const handleLogout = async () => {
    if (confirm("Sign out of the CMS console?")) {
      await signOut(auth);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-gray-50 font-sans relative">
      {/* Mobile Top Bar */}
      <div className="lg:hidden flex items-center justify-between bg-white border-b border-gray-200 p-4 sticky top-0 z-40">
        <div className="flex items-center">
          <Image
            src="/vulpine-logo.png"
            alt="Vulpine Limited"
            width={100}
            height={32}
            className="h-8 w-auto object-contain"
          />
        </div>
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 text-dark">
          {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-dark/50 z-40 lg:hidden" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* Sidebar navigation */}
      <aside className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-dark text-white flex flex-col justify-between shrink-0 transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        <div>
          {/* Header/Logo */}
          <div className="p-6 border-b border-primary/20">
            <Image
              src="/vulpine-logo.png"
              alt="Vulpine Limited"
              width={130}
              height={48}
              className="h-12 w-auto object-contain brightness-0 invert"
            />
            <span className="text-[9px] tracking-[0.2em] text-accent uppercase font-bold block mt-2">CMS Admin</span>
          </div>

          {/* Nav Items */}
          <nav className="p-4 space-y-1">
            <SidebarItem 
              active={activeTab === 'visibility'} 
              icon={Eye} 
              label="Visibility Toggle" 
              onClick={() => { setActiveTab('visibility'); setIsSidebarOpen(false); }} 
            />
            <SidebarItem 
              active={activeTab === 'sections'} 
              icon={Layers} 
              label="Page Editor" 
              onClick={() => { setActiveTab('sections'); setIsSidebarOpen(false); }} 
            />
            <SidebarItem 
              active={activeTab === 'branding'} 
              icon={Palette} 
              label="Brand Settings" 
              onClick={() => { setActiveTab('branding'); setIsSidebarOpen(false); }} 
            />
            <SidebarItem 
              active={activeTab === 'projects'} 
              icon={Briefcase} 
              label="Projects Manager" 
              onClick={() => { setActiveTab('projects'); setIsSidebarOpen(false); }} 
            />
            <SidebarItem 
              active={activeTab === 'team'} 
              icon={Users} 
              label="Team Manager" 
              onClick={() => { setActiveTab('team'); setIsSidebarOpen(false); }} 
            />
            <SidebarItem 
              active={activeTab === 'testimonials'} 
              icon={MessageSquare} 
              label="Testimonials" 
              onClick={() => { setActiveTab('testimonials'); setIsSidebarOpen(false); }} 
            />
            <SidebarItem 
              active={activeTab === 'images'} 
              icon={ImageIcon} 
              label="Image Manager" 
              onClick={() => { setActiveTab('images'); setIsSidebarOpen(false); }} 
            />
            <SidebarItem 
              active={activeTab === 'contact'} 
              icon={Phone} 
              label="Contact Info" 
              onClick={() => { setActiveTab('contact'); setIsSidebarOpen(false); }} 
            />
            <SidebarItem 
              active={activeTab === 'banners'} 
              icon={LayoutPanelTop} 
              label="Page Banners" 
              onClick={() => { setActiveTab('banners'); setIsSidebarOpen(false); }} 
            />
          </nav>
        </div>

        {/* Footer/Logout */}
        <div className="p-4 border-t border-primary/20">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 p-3 text-white/70 hover:text-accent hover:bg-primary/30 font-bold text-xs uppercase tracking-widest architectural-btn transition-colors cursor-pointer"
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-8 max-h-screen overflow-y-auto">
        {loading ? (
          <div className="h-full flex items-center justify-center text-dark/50 font-sans">
            Loading CMS data...
          </div>
        ) : (
          <div className="max-w-6xl mx-auto space-y-6">
            
            {/* Visibility Manager Panel */}
            {activeTab === 'visibility' && (
              <VisibilityPanel sections={sections} />
            )}

            {/* Brand Settings Panel */}
            {activeTab === 'branding' && branding && (
              <BrandingPanel branding={branding} />
            )}

            {/* Page Sections Editor Panel */}
            {activeTab === 'sections' && (
              <SectionsPanel sections={sections} />
            )}

            {/* Projects Manager Panel */}
            {activeTab === 'projects' && (
              <ProjectsPanel initialProjects={projects} />
            )}

            {/* Team Manager Panel */}
            {activeTab === 'team' && (
              <TeamPanel />
            )}

            {/* Testimonials Manager Panel */}
            {activeTab === 'testimonials' && (
              <TestimonialsPanel initialTestimonials={testimonials} />
            )}

            {/* Image Upload Manager Panel */}
            {activeTab === 'images' && (
              <ImagesPanel uploadedImages={uploadedImages} setUploadedImages={setUploadedImages} />
            )}

            {/* Contact Info Editor Panel */}
            {activeTab === 'contact' && (
              <ContactInfoPanel />
            )}

            {/* Page Banners Panel */}
            {activeTab === 'banners' && (
              <PageBannersPanel />
            )}

          </div>
        )}
      </main>
    </div>
  );
}

/* Sidebar Navigation Item */
interface SidebarItemProps {
  active: boolean;
  icon: React.ComponentType<any>;
  label: string;
  onClick: () => void;
}
function SidebarItem({ active, icon: Icon, label, onClick }: SidebarItemProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center space-x-3.5 px-4 py-3.5 text-xs font-bold uppercase tracking-wider transition-colors duration-200 architectural-btn text-left cursor-pointer ${
        active 
          ? 'bg-accent text-dark border-l-4 border-primary' 
          : 'text-white/70 hover:text-white hover:bg-primary/20'
      }`}
    >
      <Icon size={16} />
      <span>{label}</span>
    </button>
  );
}

/* 1. VISIBILITY PANEL */
function VisibilityPanel({ sections }: { sections: { [id: string]: SectionData } }) {
  const toggleVisibility = async (id: string, current: boolean) => {
    try {
      await updateDoc(doc(db, 'sections', id), { visible: !current });
    } catch (err) {
      console.error(err);
      alert('Failed to update visibility toggle.');
    }
  };

  return (
    <div className="bg-white border border-gray-200 p-8 architectural-card shadow-sm space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-dark">Section Visibility Controls</h2>
        <p className="text-dark/60 font-sans text-xs mt-1">Master switchboard to toggle page components on or off on the public website.</p>
      </div>

      <div className="divide-y divide-gray-100">
        {Object.entries(sections).map(([id, s]) => (
          <div key={id} className="py-4 flex items-center justify-between">
            <div>
              <h4 className="font-serif text-sm font-bold text-dark uppercase tracking-wide">{id} Section</h4>
              <p className="text-dark/50 font-sans text-xs mt-0.5">{s.heading || 'No Heading Defined'}</p>
            </div>
            <button
              onClick={() => toggleVisibility(id, s.visible)}
              className={`px-4 py-2 text-[10px] font-bold uppercase tracking-wider architectural-btn cursor-pointer ${
                s.visible 
                  ? 'bg-accent text-dark border-2 border-accent' 
                  : 'bg-gray-100 text-gray-500 border-2 border-transparent'
              }`}
            >
              {s.visible ? 'VISIBLE' : 'HIDDEN'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* 2. BRANDING PANEL */
function BrandingPanel({ branding }: { branding: BrandingSettings }) {
  const [form, setForm] = useState<BrandingSettings>({ ...branding });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await setDoc(doc(db, 'settings', 'branding'), form);
      alert('Brand colors saved successfully! Client website is updated.');
    } catch (err) {
      console.error(err);
      alert('Failed to save colors.');
    } finally {
      setSaving(false);
    }
  };

  const handleColorChange = (key: keyof BrandingSettings, val: string) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-gray-200 p-8 architectural-card shadow-sm space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="font-serif text-2xl font-bold text-dark">Brand Design System</h2>
          <p className="text-dark/60 font-sans text-xs mt-1">Select and customize global brand color scheme variables. Changes reflect in real-time on page load.</p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="architectural-btn bg-primary text-white font-sans text-xs font-bold uppercase tracking-widest px-6 py-3 hover:bg-primary-dark transition-all flex items-center space-x-2 cursor-pointer"
        >
          <Save size={14} />
          <span>{saving ? 'Saving...' : 'Save Settings'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        <ColorPickerItem label="Primary (Deep Forest Green)" value={form.primary} onChange={(val) => handleColorChange('primary', val)} />
        <ColorPickerItem label="Accent (Lime Green)" value={form.accent} onChange={(val) => handleColorChange('accent', val)} />
        <ColorPickerItem label="Accent Mid (Medium Lime)" value={form.accentMid} onChange={(val) => handleColorChange('accentMid', val)} />
        <ColorPickerItem label="Light Green Tint" value={form.lightGreen} onChange={(val) => handleColorChange('lightGreen', val)} />
        <ColorPickerItem label="Surface Off-White" value={form.surface} onChange={(val) => handleColorChange('surface', val)} />
        <ColorPickerItem label="Teal support" value={form.teal} onChange={(val) => handleColorChange('teal', val)} />
        <ColorPickerItem label="White backdrop" value={form.white} onChange={(val) => handleColorChange('white', val)} />
        <ColorPickerItem label="Near-Black Text" value={form.dark} onChange={(val) => handleColorChange('dark', val)} />
      </div>
    </form>
  );
}

function ColorPickerItem({ label, value, onChange }: { label: string; value: string; onChange: (val: string) => void }) {
  return (
    <div className="border border-gray-200 p-4 space-y-3.5 architectural-card flex flex-col justify-between">
      <span className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">{label}</span>
      <div className="flex items-center space-x-3">
        <input 
          type="color" 
          value={value} 
          onChange={(e) => onChange(e.target.value)} 
          className="w-10 h-10 border border-gray-200 cursor-pointer p-0 bg-transparent rounded"
        />
        <input 
          type="text" 
          value={value} 
          onChange={(e) => onChange(e.target.value)} 
          className="bg-gray-50 border border-gray-200 px-3 py-1.5 text-xs font-mono font-bold uppercase w-28 text-center"
        />
      </div>
    </div>
  );
}

/* 3. SECTIONS PANEL (PAGE EDITOR WITH LIVE PREVIEW) */
function SectionsPanel({ sections }: { sections: { [id: string]: SectionData } }) {
  const [selectedId, setSelectedId] = useState<string>('hero');
  const [editorForm, setEditorForm] = useState<SectionData | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (sections[selectedId]) {
      setEditorForm({ ...sections[selectedId] });
    }
  }, [selectedId, sections]);

  const handleFieldChange = (key: keyof SectionData, val: any) => {
    if (editorForm) {
      setEditorForm((prev) => prev ? { ...prev, [key]: val } : null);
    }
  };

  const saveSectionContent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editorForm) return;
    setSaving(true);
    try {
      // Always preserve visible flag — default to true so sections never silently disappear
      const payload = { ...editorForm, visible: editorForm.visible ?? true };
      await setDoc(doc(db, 'sections', selectedId), payload);
      alert(`Section ${selectedId} content updated successfully!`);
    } catch (err) {
      console.error(err);
      alert('Failed to save section content.');
    } finally {
      setSaving(false);
    }
  };

  const handleItemImageUpload = async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0] || !editorForm) return;
    setUploading(true);
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', 'enviromate_unsigned');
    
    try {
      const res = await fetch(`https://api.cloudinary.com/v1_1/dpu3sdksr/image/upload`, {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (data.secure_url) {
        const newItems = [...(editorForm.items || [])];
        newItems[index] = { ...newItems[index], image: data.secure_url };
        handleFieldChange('items', newItems);
      }
    } catch (err) {
      console.error(err);
      alert('Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSectionImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0] || !editorForm) return;
    setUploading(true);
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', 'enviromate_unsigned');
    
    try {
      const res = await fetch(`https://api.cloudinary.com/v1_1/dpu3sdksr/image/upload`, {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (data.secure_url) {
        const newImages = [...(editorForm.images || [])];
        newImages[0] = data.secure_url;
        handleFieldChange('images', newImages);
      }
    } catch (err) {
      console.error(err);
      alert('Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  if (!editorForm) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      
      {/* Left side: Editor form */}
      <form onSubmit={saveSectionContent} className="lg:col-span-7 bg-white border border-gray-200 p-8 architectural-card shadow-sm space-y-6">
        <div className="flex justify-between items-center border-b border-gray-100 pb-4">
          <div className="space-y-1">
            <h2 className="font-serif text-xl font-bold text-dark">Page Section Editor</h2>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="bg-gray-50 border border-gray-200 px-3 py-1 text-xs font-bold uppercase tracking-wider"
            >
              {Object.keys(sections).map((id) => (
                <option key={id} value={id}>{id.toUpperCase()}</option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="architectural-btn bg-primary text-white font-sans text-xs font-bold uppercase tracking-widest px-6 py-2.5 hover:bg-primary-dark transition-all flex items-center space-x-2 cursor-pointer"
          >
            <Save size={14} />
            <span>{saving ? 'Saving...' : 'Save Content'}</span>
          </button>
        </div>

        {/* Dynamic Fields based on schema */}
        {editorForm.heading !== undefined && (
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Heading Title</label>
            <input
              type="text"
              value={editorForm.heading || ''}
              onChange={(e) => handleFieldChange('heading', e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 px-4 py-2.5 text-xs font-sans focus:outline-none"
            />
          </div>
        )}

        {editorForm.subheading !== undefined && (
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Sub-Heading</label>
            <input
              type="text"
              value={editorForm.subheading || ''}
              onChange={(e) => handleFieldChange('subheading', e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 px-4 py-2.5 text-xs font-sans focus:outline-none"
            />
          </div>
        )}

        {editorForm.body !== undefined && (
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Body Copy</label>
            <textarea
              rows={4}
              value={editorForm.body || ''}
              onChange={(e) => handleFieldChange('body', e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 px-4 py-2.5 text-xs font-sans focus:outline-none leading-relaxed"
            />
          </div>
        )}

        {editorForm.ctaLabel !== undefined && (
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">CTA Button Label</label>
              <input
                type="text"
                value={editorForm.ctaLabel || ''}
                onChange={(e) => handleFieldChange('ctaLabel', e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 px-4 py-2.5 text-xs font-sans focus:outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">CTA Redirect Link</label>
              <input
                type="text"
                value={editorForm.ctaLink || ''}
                onChange={(e) => handleFieldChange('ctaLink', e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 px-4 py-2.5 text-xs font-sans focus:outline-none"
              />
            </div>
          </div>
        )}

        {editorForm.ceoQuote !== undefined && (
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">CEO Pull Quote</label>
            <textarea
              rows={3}
              value={editorForm.ceoQuote || ''}
              onChange={(e) => handleFieldChange('ceoQuote', e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 px-4 py-2.5 text-xs font-sans focus:outline-none font-serif italic font-bold"
            />
          </div>
        )}

        {(editorForm.images !== undefined || selectedId === 'hero') && (
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Background / Feature Image URL</label>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={editorForm.images?.[0] || ''}
                onChange={(e) => {
                  const newImages = [...(editorForm.images || [])];
                  newImages[0] = e.target.value;
                  handleFieldChange('images', newImages);
                }}
                placeholder="https://..."
                className="flex-1 bg-gray-50 border border-gray-200 px-4 py-2.5 text-xs font-sans focus:outline-none"
              />
              <label className={`cursor-pointer border border-gray-200 px-4 py-2.5 text-[10px] font-bold uppercase flex items-center space-x-1 transition-colors ${uploading ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'bg-gray-100 hover:bg-gray-200'}`}>
                <Upload size={14} />
                <span>{uploading ? 'Uploading...' : 'Upload'}</span>
                <input type="file" className="hidden" accept="image/*" onChange={handleSectionImageUpload} disabled={uploading} />
              </label>
            </div>
            {editorForm.images?.[0] && (
              <div className="mt-4 w-full h-48 bg-gray-100 border border-gray-200 relative">
                <img src={editorForm.images[0]} alt="Preview" className="w-full h-full object-cover" />
              </div>
            )}
          </div>
        )}

        {selectedId === 'services' && (
          <div className="space-y-4 pt-6 border-t border-gray-100">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-bold uppercase tracking-wider text-dark/80">Service Divisions</h3>
              <button
                type="button"
                onClick={() => {
                  const newItems = [...(editorForm.items || [])];
                  newItems.push({ id: `service_${Date.now()}`, title: 'New Service', description: '', icon: 'Building2', image: '' });
                  handleFieldChange('items', newItems);
                }}
                className="text-[10px] bg-gray-100 px-3 py-1 font-bold uppercase tracking-wider hover:bg-gray-200 cursor-pointer"
              >
                + Add Service
              </button>
            </div>
            
            {(editorForm.items || []).map((item: any, idx: number) => (
              <div key={item.id || idx} className="border border-gray-200 p-4 space-y-4 bg-gray-50/30">
                <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                  <span className="text-[10px] font-bold text-dark/50">ITEM #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => {
                      const newItems = [...(editorForm.items || [])];
                      newItems.splice(idx, 1);
                      handleFieldChange('items', newItems);
                    }}
                    className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                  >
                    <Trash size={12} />
                  </button>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Title</label>
                    <input
                      type="text"
                      value={item.title || ''}
                      onChange={(e) => {
                        const newItems = [...(editorForm.items || [])];
                        newItems[idx] = { ...newItems[idx], title: e.target.value };
                        handleFieldChange('items', newItems);
                      }}
                      className="w-full bg-white border border-gray-200 px-3 py-2 text-xs focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Lucide Icon Name</label>
                    <input
                      type="text"
                      value={item.icon || ''}
                      onChange={(e) => {
                        const newItems = [...(editorForm.items || [])];
                        newItems[idx] = { ...newItems[idx], icon: e.target.value };
                        handleFieldChange('items', newItems);
                      }}
                      placeholder="e.g. Building2"
                      className="w-full bg-white border border-gray-200 px-3 py-2 text-xs focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Description</label>
                  <textarea
                    rows={2}
                    value={item.description || ''}
                    onChange={(e) => {
                      const newItems = [...(editorForm.items || [])];
                      newItems[idx] = { ...newItems[idx], description: e.target.value };
                      handleFieldChange('items', newItems);
                    }}
                    className="w-full bg-white border border-gray-200 px-3 py-2 text-xs focus:outline-none"
                  />
                </div>

                {/* Details / Scope Breakdown sub-list */}
                <div className="space-y-2 pt-2 border-t border-gray-100">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Scope Breakdown (bullet points)</label>
                    <button
                      type="button"
                      onClick={() => {
                        const newItems = [...(editorForm.items || [])];
                        const details = [...(newItems[idx].details || []), ''];
                        newItems[idx] = { ...newItems[idx], details };
                        handleFieldChange('items', newItems);
                      }}
                      className="text-[10px] bg-gray-100 px-2 py-1 font-bold uppercase tracking-wider hover:bg-gray-200 cursor-pointer"
                    >+ Add Line</button>
                  </div>
                  {(item.details || []).map((detail: string, dIdx: number) => (
                    <div key={dIdx} className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={detail || ''}
                        onChange={(e) => {
                          const newItems = [...(editorForm.items || [])];
                          const details = [...(newItems[idx].details || [])];
                          details[dIdx] = e.target.value;
                          newItems[idx] = { ...newItems[idx], details };
                          handleFieldChange('items', newItems);
                        }}
                        className="flex-grow bg-white border border-gray-200 px-3 py-1.5 text-xs focus:outline-none"
                        placeholder="e.g. Foundational marking & excavation"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const newItems = [...(editorForm.items || [])];
                          const details = [...(newItems[idx].details || [])];
                          details.splice(dIdx, 1);
                          newItems[idx] = { ...newItems[idx], details };
                          handleFieldChange('items', newItems);
                        }}
                        className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                      >
                        <Trash size={11} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Image</label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={item.image || ''}
                      onChange={(e) => {
                        const newItems = [...(editorForm.items || [])];
                        newItems[idx] = { ...newItems[idx], image: e.target.value };
                        handleFieldChange('items', newItems);
                      }}
                      placeholder="Image URL"
                      className="flex-1 bg-white border border-gray-200 px-3 py-2 text-xs focus:outline-none"
                    />
                    <label className={`cursor-pointer border border-gray-200 px-3 py-2 text-[10px] font-bold uppercase flex items-center space-x-1 ${uploading ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'bg-gray-100 hover:bg-gray-200'}`}>
                      <Upload size={12} />
                      <span>{uploading ? 'Uploading...' : 'Upload'}</span>
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => handleItemImageUpload(idx, e)} disabled={uploading} />
                    </label>
                  </div>
                  {item.image && (
                    <div className="mt-2 w-full h-24 bg-gray-100 border border-gray-200 relative">
                      <img src={item.image} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {selectedId === 'stats' && (
          <div className="space-y-4 pt-6 border-t border-gray-100">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-bold uppercase tracking-wider text-dark/80">Stats Counter Items</h3>
              <button
                type="button"
                onClick={() => {
                  const newItems = [...(editorForm.items || [])];
                  newItems.push({ label: 'New Stat', value: '10+', number: 10 });
                  handleFieldChange('items', newItems);
                }}
                className="text-[10px] bg-gray-100 px-3 py-1 font-bold uppercase tracking-wider hover:bg-gray-200 cursor-pointer"
              >
                + Add Stat
              </button>
            </div>
            
            {(editorForm.items || []).map((item: any, idx: number) => (
              <div key={idx} className="border border-gray-200 p-4 space-y-4 bg-gray-50/30">
                <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                  <span className="text-[10px] font-bold text-dark/50">STAT ITEM #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => {
                      const newItems = [...(editorForm.items || [])];
                      newItems.splice(idx, 1);
                      handleFieldChange('items', newItems);
                    }}
                    className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                  >
                    <Trash size={12} />
                  </button>
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Label</label>
                    <input
                      type="text"
                      value={item.label || ''}
                      onChange={(e) => {
                        const newItems = [...(editorForm.items || [])];
                        newItems[idx] = { ...newItems[idx], label: e.target.value };
                        handleFieldChange('items', newItems);
                      }}
                      className="w-full bg-white border border-gray-200 px-3 py-2 text-xs focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Display Value (Suffix)</label>
                    <input
                      type="text"
                      value={item.value || ''}
                      onChange={(e) => {
                        const newItems = [...(editorForm.items || [])];
                        newItems[idx] = { ...newItems[idx], value: e.target.value };
                        handleFieldChange('items', newItems);
                      }}
                      className="w-full bg-white border border-gray-200 px-3 py-2 text-xs focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Target Number</label>
                    <input
                      type="number"
                      value={item.number || 0}
                      onChange={(e) => {
                        const newItems = [...(editorForm.items || [])];
                        newItems[idx] = { ...newItems[idx], number: parseInt(e.target.value) || 0 };
                        handleFieldChange('items', newItems);
                      }}
                      className="w-full bg-white border border-gray-200 px-3 py-2 text-xs focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {selectedId === 'strengths' && (
          <div className="space-y-4 pt-6 border-t border-gray-100">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-bold uppercase tracking-wider text-dark/80">Pillars of Strength</h3>
              <button
                type="button"
                onClick={() => {
                  const newItems = [...(editorForm.items || [])];
                  newItems.push({ title: 'New strength pillar', description: '' });
                  handleFieldChange('items', newItems);
                }}
                className="text-[10px] bg-gray-100 px-3 py-1 font-bold uppercase tracking-wider hover:bg-gray-200 cursor-pointer"
              >
                + Add Strength
              </button>
            </div>
            
            {(editorForm.items || []).map((item: any, idx: number) => (
              <div key={idx} className="border border-gray-200 p-4 space-y-4 bg-gray-50/30">
                <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                  <span className="text-[10px] font-bold text-dark/50">STRENGTH ITEM #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => {
                      const newItems = [...(editorForm.items || [])];
                      newItems.splice(idx, 1);
                      handleFieldChange('items', newItems);
                    }}
                    className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                  >
                    <Trash size={12} />
                  </button>
                </div>
                
                <div className="space-y-2">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Title</label>
                    <input
                      type="text"
                      value={item.title || ''}
                      onChange={(e) => {
                        const newItems = [...(editorForm.items || [])];
                        newItems[idx] = { ...newItems[idx], title: e.target.value };
                        handleFieldChange('items', newItems);
                      }}
                      className="w-full bg-white border border-gray-200 px-3 py-2 text-xs focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Description</label>
                    <textarea
                      rows={2}
                      value={item.description || ''}
                      onChange={(e) => {
                        const newItems = [...(editorForm.items || [])];
                        newItems[idx] = { ...newItems[idx], description: e.target.value };
                        handleFieldChange('items', newItems);
                      }}
                      className="w-full bg-white border border-gray-200 px-3 py-2 text-xs focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {selectedId === 'about' && (
          <div className="space-y-4 pt-6 border-t border-gray-100">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-bold uppercase tracking-wider text-dark/80">Vision & Mission Statements</h3>
              <button
                type="button"
                onClick={() => {
                  const newItems = [...(editorForm.items || [])];
                  newItems.push({ title: 'Statement Title', content: '' });
                  handleFieldChange('items', newItems);
                }}
                className="text-[10px] bg-gray-100 px-3 py-1 font-bold uppercase tracking-wider hover:bg-gray-200 cursor-pointer"
              >
                + Add Statement
              </button>
            </div>
            
            {(editorForm.items || []).map((item: any, idx: number) => (
              <div key={idx} className="border border-gray-200 p-4 space-y-4 bg-gray-50/30">
                <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                  <span className="text-[10px] font-bold text-dark/50">STATEMENT ITEM #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => {
                      const newItems = [...(editorForm.items || [])];
                      newItems.splice(idx, 1);
                      handleFieldChange('items', newItems);
                    }}
                    className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                  >
                    <Trash size={12} />
                  </button>
                </div>
                
                <div className="space-y-2">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Statement Title</label>
                    <input
                      type="text"
                      value={item.title || ''}
                      onChange={(e) => {
                        const newItems = [...(editorForm.items || [])];
                        newItems[idx] = { ...newItems[idx], title: e.target.value };
                        handleFieldChange('items', newItems);
                      }}
                      className="w-full bg-white border border-gray-200 px-3 py-2 text-xs focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Content</label>
                    <textarea
                      rows={3}
                      value={item.content || ''}
                      onChange={(e) => {
                        const newItems = [...(editorForm.items || [])];
                        newItems[idx] = { ...newItems[idx], content: e.target.value };
                        handleFieldChange('items', newItems);
                      }}
                      className="w-full bg-white border border-gray-200 px-3 py-2 text-xs focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {selectedId === 'clients' && (
          <div className="space-y-4 pt-6 border-t border-gray-100">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-bold uppercase tracking-wider text-dark/80">Client Sectors & Partners</h3>
              <button
                type="button"
                onClick={() => {
                  const newItems = [...(editorForm.items || [])];
                  newItems.push('New Sector');
                  handleFieldChange('items', newItems);
                }}
                className="text-[10px] bg-gray-100 px-3 py-1 font-bold uppercase tracking-wider hover:bg-gray-200 cursor-pointer"
              >
                + Add Client Sector
              </button>
            </div>
            
            {(editorForm.items || []).map((item: string, idx: number) => (
              <div key={idx} className="flex items-center space-x-2 border border-gray-200 p-3 bg-gray-50/30">
                <input
                  type="text"
                  value={item || ''}
                  onChange={(e) => {
                    const newItems = [...(editorForm.items || [])];
                    newItems[idx] = e.target.value;
                    handleFieldChange('items', newItems);
                  }}
                  className="flex-grow bg-white border border-gray-200 px-3 py-2 text-xs focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    const newItems = [...(editorForm.items || [])];
                    newItems.splice(idx, 1);
                    handleFieldChange('items', newItems);
                  }}
                  className="text-red-500 hover:text-red-700 p-2 cursor-pointer"
                >
                  <Trash size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </form>

      {/* Right side: Live Preview Frame */}
      <div className="lg:col-span-5 bg-dark text-white p-6 border-t-4 border-accent shadow-md architectural-card space-y-6">
        <div>
          <span className="text-[9px] font-bold uppercase tracking-widest text-accent bg-primary px-3 py-1">LIVE CMS PREVIEW</span>
          <h4 className="font-serif text-sm font-bold text-white mt-4 uppercase">Section Render Model: {selectedId}</h4>
        </div>

        <div className="border border-white/10 p-6 space-y-4">
          {selectedId === 'hero' && (
            <div className="space-y-4 text-center">
              <span className="text-[9px] tracking-[0.2em] text-accent uppercase font-bold">{editorForm.subheading}</span>
              <h3 className="font-serif text-xl font-bold leading-snug">{editorForm.heading}</h3>
              <p className="text-white/60 font-sans text-[11px] leading-relaxed line-clamp-3">{editorForm.body}</p>
              <div className="pt-2 flex justify-center space-x-2">
                <button className="architectural-btn bg-accent text-dark text-[10px] font-bold uppercase px-4 py-2">{editorForm.ctaLabel}</button>
                <button className="architectural-btn border border-white text-white text-[10px] font-bold uppercase px-4 py-2">Contact Us</button>
              </div>
            </div>
          )}

          {selectedId === 'about' && (
            <div className="space-y-4">
              <span className="text-[9px] text-accent uppercase font-bold">{selectedId.toUpperCase()}</span>
              <div className="border-l-2 border-accent pl-3">
                <p className="font-serif text-xs italic font-bold text-white/90">"{editorForm.ceoQuote}"</p>
              </div>
              <h4 className="font-serif text-sm font-bold mt-3">{editorForm.heading}</h4>
              <p className="text-white/60 text-[11px] leading-relaxed">{editorForm.body}</p>
              
              {editorForm.items && editorForm.items.length > 0 && (
                <div className="mt-4 pt-4 border-t border-white/10 space-y-3">
                  <h5 className="text-[10px] font-bold uppercase tracking-wider text-accent">Statements:</h5>
                  {editorForm.items.map((item: any, idx: number) => (
                    <div key={idx} className="bg-white/5 border border-white/10 p-3">
                      <h6 className="text-[10px] font-bold font-serif">{item.title}</h6>
                      <p className="text-white/50 text-[9px] leading-relaxed mt-1">{item.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {selectedId === 'cta' && (
            <div className="space-y-4 text-center">
              <h3 className="font-serif text-lg font-bold">{editorForm.heading}</h3>
              <p className="text-white/60 font-sans text-xs">{editorForm.subheading}</p>
              <button className="architectural-btn bg-accent text-dark text-[10px] font-bold uppercase px-6 py-2">{editorForm.ctaLabel}</button>
            </div>
          )}

          {selectedId === 'stats' && (
            <div className="space-y-3">
              <span className="text-[9px] text-accent uppercase font-bold">{selectedId.toUpperCase()}</span>
              <div className="grid grid-cols-2 gap-4">
                {(editorForm.items || []).map((item: any, idx: number) => (
                  <div key={idx} className="bg-white/5 border border-white/10 p-4 text-center">
                    <div className="text-accent font-serif text-lg font-bold">{item.value || '0'}</div>
                    <div className="text-white/60 text-[9px] font-sans uppercase mt-1">{item.label || 'No Label'}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {selectedId === 'services' && (
            <div className="space-y-3">
              <span className="text-[9px] text-accent uppercase font-bold">{selectedId.toUpperCase()}</span>
              <h4 className="font-serif text-sm font-bold">{editorForm.heading}</h4>
              <p className="text-white/60 text-[10px]">{editorForm.subheading}</p>
              <div className="grid grid-cols-1 gap-2 pt-2">
                {(editorForm.items || []).map((item: any, idx: number) => (
                  <div key={idx} className="bg-white/5 border border-white/10 p-3 flex items-start space-x-3">
                    <div className="bg-accent/20 text-accent p-1.5 text-xs font-bold uppercase">
                      {item.icon ? item.icon.substring(0, 2) : 'Zap'}
                    </div>
                    <div>
                      <h5 className="text-[11px] font-bold font-serif">{item.title}</h5>
                      <p className="text-white/50 text-[9px] leading-relaxed mt-1">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {selectedId === 'strengths' && (
            <div className="space-y-3">
              <span className="text-[9px] text-accent uppercase font-bold">{selectedId.toUpperCase()}</span>
              <h4 className="font-serif text-sm font-bold">{editorForm.heading}</h4>
              <p className="text-white/60 text-[10px]">{editorForm.subheading}</p>
              <div className="grid grid-cols-2 gap-2 pt-2">
                {(editorForm.items || []).map((item: any, idx: number) => (
                  <div key={idx} className="bg-white/5 border border-white/10 p-3">
                    <h5 className="text-[10px] font-bold font-serif text-accent">{item.title}</h5>
                    <p className="text-white/50 text-[9px] leading-relaxed mt-1">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {selectedId === 'clients' && (
            <div className="space-y-3">
              <span className="text-[9px] text-accent uppercase font-bold">{selectedId.toUpperCase()}</span>
              <h4 className="font-serif text-sm font-bold">{editorForm.heading}</h4>
              <p className="text-white/60 text-[10px]">{editorForm.subheading}</p>
              <div className="flex flex-wrap gap-2 pt-2">
                {(editorForm.items || []).map((item: string, idx: number) => (
                  <span key={idx} className="bg-white/5 border border-white/10 text-[9px] px-2.5 py-1 text-white/80 font-sans uppercase">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          )}

          {!['hero', 'about', 'cta', 'stats', 'services', 'strengths', 'clients'].includes(selectedId) && (
            <div className="text-center text-white/40 text-xs font-sans py-12">
              Structured grid section. Fields update metadata details.
            </div>
          )}
        </div>
      </div>

    </div>
  );
}

/* 4. PROJECTS MANAGER PANEL */
function ProjectsPanel({ initialProjects }: { initialProjects: ProjectData[] }) {
  const [projects, setProjects] = useState<ProjectData[]>(initialProjects);
  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState<ProjectData>({
    id: '',
    title: '',
    category: 'Building Works',
    location: '',
    client: '',
    status: 'Completed',
    description: '',
    images: [],
    visible: true
  });
  const [imageInput, setImageInput] = useState('');
  const [uploading, setUploading] = useState(false);

  const openAddModal = () => {
    setEditMode(false);
    setForm({
      id: 'proj_' + Date.now(),
      title: '',
      category: 'Building Works',
      location: '',
      client: '',
      status: 'Completed',
      description: '',
      images: [],
      visible: true
    });
    setImageInput('');
    setModalOpen(true);
  };

  const openEditModal = (proj: ProjectData) => {
    setEditMode(true);
    setForm({ ...proj });
    setImageInput('');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.location || form.images.length === 0) {
      alert('Missing details or image URLs.');
      return;
    }
    try {
      await setDoc(doc(db, 'projects', form.id), form);
      alert('Project saved successfully!');
      
      // Update local state
      if (editMode) {
        setProjects((prev) => prev.map((p) => p.id === form.id ? form : p));
      } else {
        setProjects((prev) => [...prev, form]);
      }
      setModalOpen(false);
    } catch (err) {
      console.error(err);
      alert('Failed to save project.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this project?')) return;
    try {
      await deleteDoc(doc(db, 'projects', id));
      setProjects((prev) => prev.filter((p) => p.id !== id));
      alert('Project deleted.');
    } catch (err) {
      console.error(err);
      alert('Failed to delete.');
    }
  };

  // Cloudinary Upload helper inside form
  const handleFormUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    setUploading(true);
    try {
      const file = e.target.files[0];
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', 'enviromate_unsigned');

      const res = await fetch(`https://api.cloudinary.com/v1_1/dpu3sdksr/image/upload`, {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (data.secure_url) {
        setForm((prev) => ({
          ...prev,
          images: [...prev.images, data.secure_url]
        }));
      } else {
        throw new Error('No URL returned');
      }
    } catch (err) {
      console.error(err);
      alert('Cloudinary upload failed. Check file type/preset.');
    } finally {
      setUploading(false);
    }
  };

  const addImageUrl = () => {
    if (imageInput.trim()) {
      setForm((prev) => ({
        ...prev,
        images: [...prev.images, imageInput.trim()]
      }));
      setImageInput('');
    }
  };

  const removeImageIdx = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx)
    }));
  };

  return (
    <div className="bg-white border border-gray-200 p-8 architectural-card shadow-sm space-y-6 relative">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="font-serif text-2xl font-bold text-dark">Project Portfolio Manager</h2>
          <p className="text-dark/60 font-sans text-xs mt-1">Add, update, or remove construction works from the project list.</p>
        </div>
        <button
          onClick={openAddModal}
          className="architectural-btn bg-accent text-dark font-sans text-xs font-bold uppercase tracking-widest px-5 py-3 hover:bg-accent-mid transition-all flex items-center space-x-2 cursor-pointer"
        >
          <Plus size={14} />
          <span>Add Project</span>
        </button>
      </div>

      {/* Grid of Projects */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {projects.map((proj) => (
          <div key={proj.id} className="border border-gray-200 architectural-card flex flex-col justify-between overflow-hidden">
            <div className="relative aspect-video bg-gray-100">
              <img src={proj.images[0]} alt="" className="w-full h-full object-cover" />
              <div className="absolute top-2 left-2 bg-accent text-dark font-sans text-[8px] font-bold tracking-widest uppercase px-2 py-0.5">
                {proj.category}
              </div>
            </div>
            <div className="p-4 space-y-3.5 flex-grow flex flex-col justify-between">
              <div>
                <h4 className="font-serif text-sm font-bold text-dark leading-snug line-clamp-1">{proj.title}</h4>
                <p className="text-dark/50 text-[10px] font-sans mt-0.5">{proj.location} | {proj.client}</p>
              </div>
              
              <div className="flex items-center justify-between pt-3 border-t border-gray-100 mt-auto">
                <span className={`text-[9px] font-bold px-2 py-0.5 ${proj.visible ? 'bg-accent/25 text-dark' : 'bg-gray-100 text-gray-500'}`}>
                  {proj.visible ? 'VISIBLE' : 'HIDDEN'}
                </span>
                <div className="flex space-x-2">
                  <button onClick={() => openEditModal(proj)} className="text-primary hover:text-accent p-1 cursor-pointer"><Edit size={14} /></button>
                  <button onClick={() => handleDelete(proj.id)} className="text-red-700 hover:text-red-500 p-1 cursor-pointer"><Trash size={14} /></button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit/Add Modal Overlay */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-dark/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border-t-4 border-accent p-6 sm:p-8 max-w-lg w-full max-h-[85vh] overflow-y-auto relative architectural-card">
            <button onClick={() => setModalOpen(false)} className="absolute top-4 right-4 text-dark hover:text-accent"><X size={20} /></button>
            <h3 className="font-serif text-lg font-bold text-dark mb-6">{editMode ? 'Edit Project Details' : 'Add New Project'}</h3>
            
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Project Title *</label>
                <input type="text" required value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} className="w-full bg-gray-50 border border-gray-200 px-3 py-2 text-xs focus:outline-none" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Category *</label>
                  <select value={form.category} onChange={(e) => setForm({...form, category: e.target.value})} className="w-full bg-gray-50 border border-gray-200 px-3 py-2 text-xs focus:outline-none">
                    <option value="Building Works">Building Works</option>
                    <option value="Road Construction Works">Road Construction Works</option>
                    <option value="Water & Infrastructure">Water & Infrastructure</option>
                    <option value="Electrical Works">Electrical Works</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Project Status *</label>
                  <select value={form.status} onChange={(e) => setForm({...form, status: e.target.value})} className="w-full bg-gray-50 border border-gray-200 px-3 py-2 text-xs focus:outline-none">
                    <option value="Completed">Completed</option>
                    <option value="In Progress">In Progress</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Location *</label>
                  <input type="text" required value={form.location} onChange={(e) => setForm({...form, location: e.target.value})} className="w-full bg-gray-50 border border-gray-200 px-3 py-2 text-xs" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Client *</label>
                  <input type="text" required value={form.client} onChange={(e) => setForm({...form, client: e.target.value})} className="w-full bg-gray-50 border border-gray-200 px-3 py-2 text-xs" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Description *</label>
                <textarea rows={3} required value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} className="w-full bg-gray-50 border border-gray-200 px-3 py-2 text-xs" />
              </div>

              {/* Images Manager inside Modal */}
              <div className="space-y-3 pt-2 border-t border-gray-100">
                <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Project Gallery Images *</label>
                
                {/* Upload File to Cloudinary Button */}
                <div className="flex items-center justify-between bg-gray-50 border border-dashed border-gray-300 p-3">
                  <span className="text-[10px] text-dark/50">Upload from local device</span>
                  <label className="architectural-btn flex items-center space-x-1 bg-primary text-white text-[9px] font-bold uppercase px-3 py-1.5 cursor-pointer">
                    <Upload size={10} />
                    <span>{uploading ? 'Uploading...' : 'Upload File'}</span>
                    <input type="file" onChange={handleFormUpload} className="hidden" disabled={uploading} />
                  </label>
                </div>

                {/* Paste URL Option */}
                <div className="flex space-x-2">
                  <input 
                    type="text" 
                    placeholder="Or paste Cloudinary URL here" 
                    value={imageInput} 
                    onChange={(e) => setImageInput(e.target.value)} 
                    className="flex-grow bg-gray-50 border border-gray-200 px-3 py-1.5 text-xs" 
                  />
                  <button type="button" onClick={addImageUrl} className="architectural-btn bg-gray-200 text-dark text-[10px] font-bold uppercase px-3 cursor-pointer">Add</button>
                </div>

                {/* Image thumbnails list */}
                <div className="grid grid-cols-5 gap-2 pt-1">
                  {form.images.map((img, index) => (
                    <div key={index} className="relative aspect-square border border-gray-200 bg-gray-50 group">
                      <img src={img} alt="" className="w-full h-full object-cover" />
                      <button 
                        type="button" 
                        onClick={() => removeImageIdx(index)} 
                        className="absolute -top-1 -right-1 bg-red-700 text-white rounded-full p-0.5 hover:bg-red-500 cursor-pointer"
                      >
                        <X size={10} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <input type="checkbox" id="visible" checked={form.visible} onChange={(e) => setForm({...form, visible: e.target.checked})} className="cursor-pointer" />
                <label htmlFor="visible" className="text-xs text-dark/80 cursor-pointer">Make project visible in portfolio gallery</label>
              </div>

              <button
                type="submit"
                className="architectural-btn w-full bg-accent text-dark font-sans text-xs font-bold uppercase tracking-widest py-3 hover:bg-accent-mid transition-all cursor-pointer"
              >
                Save Project
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* 5. TEAM MANAGER PANEL */
function TeamPanel() {
  const [team, setTeam] = useState<TeamMemberData[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState<TeamMemberData>({
    id: '',
    name: '',
    title: '',
    bio: '',
    photo: '',
    visible: true
  });
  const [uploading, setUploading] = useState(false);

  // Own real-time listener — never goes stale
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'team'), (snap) => {
      const list: TeamMemberData[] = [];
      snap.forEach((d) => list.push({ ...d.data(), id: d.id } as TeamMemberData));
      setTeam(list);
      setLoading(false);
    }, (err) => {
      console.error('TeamPanel listener error:', err);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const openAddModal = () => {
    setEditMode(false);
    setForm({ id: 'team_' + Date.now(), name: '', title: '', bio: '', photo: '', visible: true });
    setModalOpen(true);
  };

  const openEditModal = (member: TeamMemberData) => {
    setEditMode(true);
    setForm({ ...member });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.title) {
      alert('Name and Title are required.');
      return;
    }
    if (!form.id) {
      alert('Member ID is missing. Please close and reopen the form.');
      return;
    }
    try {
      await setDoc(doc(db, 'team', form.id), {
        name: form.name,
        title: form.title,
        bio: form.bio,
        photo: form.photo,
        visible: form.visible ?? true,
      });
      alert(editMode ? 'Member updated! Website updated live.' : 'Member added!');
      setModalOpen(false);
    } catch (err: any) {
      console.error('Save error:', err);
      alert('Failed to save: ' + (err?.message || 'Unknown error'));
    }
  };

  const handleDelete = async (id: string) => {
    if (!id) { alert('Cannot delete: member has no Firestore ID.'); return; }
    if (!confirm('Delete this team member?')) return;
    try {
      await deleteDoc(doc(db, 'team', id));
      alert('Member deleted.');
    } catch (err) {
      console.error(err);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    setUploading(true);
    try {
      const file = e.target.files[0];
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', 'enviromate_unsigned');
      const res = await fetch(`https://api.cloudinary.com/v1_1/dpu3sdksr/image/upload`, { method: 'POST', body: formData });
      const data = await res.json();
      if (data.secure_url) setForm((prev) => ({ ...prev, photo: data.secure_url }));
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-white border border-gray-200 p-8 architectural-card shadow-sm space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="font-serif text-2xl font-bold text-dark">Team Roster Manager</h2>
          <p className="text-dark/60 font-sans text-xs mt-1">Manage profiles of managing directors, board leaders, and technical experts.</p>
        </div>
        <button onClick={openAddModal} className="architectural-btn bg-accent text-dark font-sans text-xs font-bold uppercase tracking-widest px-5 py-3 hover:bg-accent-mid transition-all flex items-center space-x-2 cursor-pointer">
          <Plus size={14} />
          <span>Add Member</span>
        </button>
      </div>

      {loading ? (
        <div className="text-dark/50 font-sans text-sm py-8 text-center">Loading team...</div>
      ) : team.length === 0 ? (
        <div className="text-dark/50 font-sans text-sm py-8 text-center">No team members yet. Add one above.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {team.map((member) => (
            <div key={member.id} className="border border-gray-200 p-4 architectural-card flex space-x-4 items-start justify-between">
              <div className="flex space-x-4 items-start">
                {member.photo ? (
                  <img src={member.photo} alt="" className="w-16 h-20 object-cover bg-gray-100" />
                ) : (
                  <div className="w-16 h-20 bg-gray-100 flex items-center justify-center text-dark/30 text-[10px] uppercase tracking-wide">No photo</div>
                )}
                <div>
                  <h4 className="font-serif text-sm font-bold text-dark">{member.name}</h4>
                  <p className="text-[10px] font-bold text-accent uppercase tracking-wider">{member.title}</p>
                  <p className="text-[11px] text-dark/60 font-sans line-clamp-2 mt-2 leading-relaxed">{member.bio}</p>
                  {member.id && <p className="text-[9px] text-dark/30 font-mono mt-1">ID: {member.id}</p>}
                </div>
              </div>
              <div className="flex flex-col space-y-2 shrink-0">
                <button onClick={() => openEditModal(member)} className="text-primary hover:text-accent p-1 cursor-pointer" title="Edit"><Edit size={14} /></button>
                <button onClick={() => handleDelete(member.id!)} className="text-red-700 hover:text-red-500 p-1 cursor-pointer" title="Delete"><Trash size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-dark/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border-t-4 border-accent p-6 sm:p-8 max-w-md w-full relative architectural-card overflow-y-auto max-h-[90vh]">
            <button onClick={() => setModalOpen(false)} className="absolute top-4 right-4 text-dark hover:text-accent cursor-pointer"><X size={20} /></button>
            <h3 className="font-serif text-lg font-bold text-dark mb-1">{editMode ? 'Edit Member' : 'Add New Member'}</h3>
            {form.id && <p className="text-[9px] font-mono text-dark/30 mb-5">Doc ID: {form.id}</p>}

            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Full Name *</label>
                <input type="text" required value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} className="w-full bg-gray-50 border border-gray-200 px-3 py-2 text-xs focus:outline-none" />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Title / Position *</label>
                <input type="text" required value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} className="w-full bg-gray-50 border border-gray-200 px-3 py-2 text-xs focus:outline-none" />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Bio Paragraph</label>
                <textarea rows={3} value={form.bio} onChange={(e) => setForm({...form, bio: e.target.value})} className="w-full bg-gray-50 border border-gray-200 px-3 py-2 text-xs focus:outline-none" />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Photo</label>
                {form.photo && <img src={form.photo} alt="" className="w-16 h-20 object-cover border border-gray-200 mb-2" />}
                {/* URL input */}
                <input
                  type="text"
                  value={form.photo}
                  onChange={(e) => setForm({...form, photo: e.target.value})}
                  placeholder="Paste image URL here..."
                  className="w-full bg-gray-50 border border-gray-200 px-3 py-2 text-xs font-mono focus:outline-none"
                />
                {/* Upload button */}
                <div className="flex items-center justify-between bg-gray-50 border border-dashed border-gray-300 p-3">
                  <span className="text-[10px] text-dark/50">Or upload from device</span>
                  <label className="architectural-btn flex items-center space-x-1 bg-primary text-white text-[9px] font-bold uppercase px-3 py-1.5 cursor-pointer">
                    <Upload size={10} />
                    <span>{uploading ? 'Uploading...' : 'Upload File'}</span>
                    <input type="file" onChange={handlePhotoUpload} className="hidden" disabled={uploading} accept="image/*" />
                  </label>
                </div>
              </div>

              <div className="flex items-center space-x-2 pt-1">
                <input
                  id="member-visible"
                  type="checkbox"
                  checked={form.visible !== false}
                  onChange={(e) => setForm({...form, visible: e.target.checked})}
                  className="accent-primary"
                />
                <label htmlFor="member-visible" className="text-[10px] font-bold uppercase tracking-wider text-dark/60 cursor-pointer">Visible on website</label>
              </div>

              <button type="submit" className="architectural-btn w-full bg-accent text-dark font-sans text-xs font-bold uppercase tracking-widest py-3 hover:bg-accent-mid transition-all cursor-pointer">Save Profile</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* 6. TESTIMONIALS MANAGER PANEL */
function TestimonialsPanel({ initialTestimonials }: { initialTestimonials: TestimonialData[] }) {
  const [testimonials, setTestimonials] = useState<TestimonialData[]>(initialTestimonials);
  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState<TestimonialData>({
    id: '',
    quote: '',
    clientName: '',
    clientTitle: '',
    company: '',
    visible: true
  });

  const openAddModal = () => {
    setEditMode(false);
    setForm({
      id: 'test_' + Date.now(),
      quote: '',
      clientName: '',
      clientTitle: '',
      company: '',
      visible: true
    });
    setModalOpen(true);
  };

  const openEditModal = (t: TestimonialData) => {
    setEditMode(true);
    setForm({ ...t });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.quote || !form.clientName || !form.company) {
      alert('Missing Quote, Client Name or Company.');
      return;
    }
    try {
      await setDoc(doc(db, 'testimonials', form.id!), form);
      alert('Testimonial saved!');
      if (editMode) {
        setTestimonials((prev) => prev.map((t) => t.id === form.id ? form : t));
      } else {
        setTestimonials((prev) => [...prev, form]);
      }
      setModalOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this testimonial?')) return;
    try {
      await deleteDoc(doc(db, 'testimonials', id));
      setTestimonials((prev) => prev.filter((t) => t.id !== id));
      alert('Testimonial deleted.');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-white border border-gray-200 p-8 architectural-card shadow-sm space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="font-serif text-2xl font-bold text-dark">Client Testimonials</h2>
          <p className="text-dark/60 font-sans text-xs mt-1">Manage reviews and quotes displayed in the homepage testimonial slider.</p>
        </div>
        <button
          onClick={openAddModal}
          className="architectural-btn bg-accent text-dark font-sans text-xs font-bold uppercase tracking-widest px-5 py-3 hover:bg-accent-mid transition-all flex items-center space-x-2 cursor-pointer"
        >
          <Plus size={14} />
          <span>Add Testimonial</span>
        </button>
      </div>

      <div className="space-y-4">
        {testimonials.map((t) => (
          <div key={t.id} className="border border-gray-200 p-6 architectural-card flex items-start justify-between bg-gray-50/50">
            <div className="space-y-3 max-w-3xl">
              <p className="font-serif text-sm italic font-bold text-dark leading-relaxed">"{t.quote}"</p>
              <span className="text-xs font-bold text-accent uppercase tracking-wider block font-sans">
                {t.clientName} — <span className="text-dark/50 normal-case font-normal">{t.clientTitle}, {t.company}</span>
              </span>
            </div>

            <div className="flex space-x-3">
              <button onClick={() => openEditModal(t)} className="text-primary hover:text-accent p-1 cursor-pointer"><Edit size={14} /></button>
              <button onClick={() => handleDelete(t.id!)} className="text-red-700 hover:text-red-500 p-1 cursor-pointer"><Trash size={14} /></button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-dark/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border-t-4 border-accent p-6 sm:p-8 max-w-md w-full relative architectural-card">
            <button onClick={() => setModalOpen(false)} className="absolute top-4 right-4 text-dark hover:text-accent"><X size={20} /></button>
            <h3 className="font-serif text-lg font-bold text-dark mb-6">{editMode ? 'Edit Testimonial' : 'Add Testimonial'}</h3>
            
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Quote Message *</label>
                <textarea rows={4} required value={form.quote} onChange={(e) => setForm({...form, quote: e.target.value})} className="w-full bg-gray-50 border border-gray-200 px-3 py-2 text-xs focus:outline-none font-serif italic" />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Client Name *</label>
                <input type="text" required value={form.clientName} onChange={(e) => setForm({...form, clientName: e.target.value})} className="w-full bg-gray-50 border border-gray-200 px-3 py-2 text-xs focus:outline-none" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Client Title *</label>
                  <input type="text" required value={form.clientTitle} onChange={(e) => setForm({...form, clientTitle: e.target.value})} className="w-full bg-gray-50 border border-gray-200 px-3 py-2 text-xs focus:outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Company *</label>
                  <input type="text" required value={form.company} onChange={(e) => setForm({...form, company: e.target.value})} className="w-full bg-gray-50 border border-gray-200 px-3 py-2 text-xs focus:outline-none" />
                </div>
              </div>

              <button type="submit" className="architectural-btn w-full bg-accent text-dark font-sans text-xs font-bold uppercase tracking-widest py-3 hover:bg-accent-mid transition-all cursor-pointer">Save Testimonial</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* 7. IMAGE MANAGER (CLOUDINARY DIRECT UPLOADER) */
function ImagesPanel({ uploadedImages, setUploadedImages }: { uploadedImages: string[]; setUploadedImages: React.Dispatch<React.SetStateAction<string[]>> }) {
  const [uploading, setUploading] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    setUploading(true);

    try {
      const file = e.target.files[0];
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', 'enviromate_unsigned'); // unsigned preset

      const res = await fetch(`https://api.cloudinary.com/v1_1/dpu3sdksr/image/upload`, {
        method: 'POST',
        body: formData
      });

      const data = await res.json();
      if (data.secure_url) {
        setUploadedImages((prev) => [data.secure_url, ...prev]);
        alert('Image uploaded to Cloudinary successfully!');
      } else {
        throw new Error(data.error?.message || 'Upload failed');
      }
    } catch (err: any) {
      console.error(err);
      alert(`Upload failed: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  const copyToClipboard = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(null), 2000);
  };

  return (
    <div className="bg-white border border-gray-200 p-8 architectural-card shadow-sm space-y-8">
      <div>
        <h2 className="font-serif text-2xl font-bold text-dark">Cloudinary Image Asset Manager</h2>
        <p className="text-dark/60 font-sans text-xs mt-1">Upload images directly to Cloudinary storage, generate secure URLs, and copy them for copy placement inside section documents.</p>
      </div>

      {/* File Upload Box */}
      <div className="border-2 border-dashed border-gray-200 p-8 flex flex-col items-center justify-center space-y-4 hover:border-accent transition-colors">
        <div className="text-gray-400"><ImageIcon size={48} /></div>
        <div className="text-center">
          <p className="text-xs text-dark/70 font-sans">Support WebP, JPEG, PNG formats</p>
          <p className="text-[10px] text-dark/40 font-sans mt-1">File sizes up to 10MB</p>
        </div>
        <label className="architectural-btn bg-primary text-white font-sans text-xs font-bold uppercase tracking-widest px-6 py-3 cursor-pointer flex items-center space-x-2 hover:bg-primary-dark transition-colors">
          <Upload size={14} />
          <span>{uploading ? 'Uploading to Cloud...' : 'Choose File'}</span>
          <input type="file" onChange={handleUpload} className="hidden" disabled={uploading} />
        </label>
      </div>

      {/* List of uploaded files */}
      {uploadedImages.length > 0 && (
        <div className="space-y-4 border-t border-gray-100 pt-6">
          <h4 className="font-serif text-sm font-bold text-dark uppercase tracking-wide">Recent Uploads</h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
            {uploadedImages.map((url, idx) => (
              <div key={idx} className="border border-gray-200 architectural-card overflow-hidden bg-gray-50 flex flex-col justify-between h-48 relative group">
                <img src={url} alt="" className="w-full h-32 object-cover" />
                <div className="p-2 flex items-center justify-between">
                  <span className="text-[9px] font-mono font-bold truncate max-w-[120px]">{url}</span>
                  <button 
                    onClick={() => copyToClipboard(url)}
                    className="text-primary hover:text-accent p-1 cursor-pointer"
                    title="Copy URL"
                  >
                    {copiedUrl === url ? <Check size={14} className="text-accent" /> : <Copy size={14} />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* 8. CONTACT INFO PANEL */
function ContactInfoPanel() {
  const [form, setForm] = useState({
    address: 'Kangundo Road, Block 2/589, Embakasi, Nairobi',
    email: 'vulpineltd@gmail.com',
    phone: '+254 720 999 925',
    poBox: '269-00400, Nairobi, Kenya',
  });
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const ref = doc(db, 'settings', 'contact');
    const unsub = onSnapshot(ref, (snap) => {
      if (snap.exists()) {
        const d = snap.data();
        setForm(prev => ({
          address: d.address || prev.address,
          email: d.email || prev.email,
          phone: d.phone || prev.phone,
          poBox: d.poBox || prev.poBox,
        }));
      }
      setLoaded(true);
    });
    return () => unsub();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await setDoc(doc(db, 'settings', 'contact'), form);
      alert('Contact info updated! Live website is now updated.');
    } catch (err) {
      console.error(err);
      alert('Failed to save contact info.');
    } finally {
      setSaving(false);
    }
  };

  if (!loaded) return <div className="font-sans text-sm text-dark/50 p-8">Loading contact info...</div>;

  return (
    <form onSubmit={handleSave} className="bg-white border border-gray-200 p-8 architectural-card shadow-sm space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="font-serif text-2xl font-bold text-dark">Contact Information Editor</h2>
          <p className="text-dark/60 font-sans text-xs mt-1">Update the address, email, phone, and P.O. Box shown on the public Contact page.</p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="architectural-btn bg-primary text-white font-sans text-xs font-bold uppercase tracking-widest px-6 py-3 hover:bg-primary-dark transition-all flex items-center space-x-2 cursor-pointer"
        >
          <Save size={14} />
          <span>{saving ? 'Saving...' : 'Save Contact Info'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="space-y-2 sm:col-span-2">
          <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Office Address</label>
          <input
            type="text"
            value={form.address}
            onChange={(e) => setForm(p => ({ ...p, address: e.target.value }))}
            className="w-full bg-gray-50 border border-gray-200 px-4 py-2.5 text-xs font-sans focus:outline-none"
            placeholder="Kangundo Road, Block 2/589, Embakasi, Nairobi"
          />
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Email Address</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm(p => ({ ...p, email: e.target.value }))}
            className="w-full bg-gray-50 border border-gray-200 px-4 py-2.5 text-xs font-sans focus:outline-none"
            placeholder="vulpineltd@gmail.com"
          />
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">Phone Number</label>
          <input
            type="text"
            value={form.phone}
            onChange={(e) => setForm(p => ({ ...p, phone: e.target.value }))}
            className="w-full bg-gray-50 border border-gray-200 px-4 py-2.5 text-xs font-sans focus:outline-none"
            placeholder="+254 720 999 925"
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <label className="text-[10px] font-bold uppercase tracking-wider text-dark/60 block">P.O. Box</label>
          <input
            type="text"
            value={form.poBox}
            onChange={(e) => setForm(p => ({ ...p, poBox: e.target.value }))}
            className="w-full bg-gray-50 border border-gray-200 px-4 py-2.5 text-xs font-sans focus:outline-none"
            placeholder="269-00400, Nairobi, Kenya"
          />
        </div>
      </div>

      {/* Live Preview */}
      <div className="border-t border-gray-100 pt-6 space-y-3">
        <h4 className="text-[10px] font-bold uppercase tracking-wider text-dark/60">Preview</h4>
        <div className="bg-dark text-white p-6 space-y-3 text-xs font-sans">
          <div><span className="text-accent font-bold uppercase tracking-wider text-[9px] mr-2">Address:</span>{form.address}</div>
          <div><span className="text-accent font-bold uppercase tracking-wider text-[9px] mr-2">Email:</span>{form.email}</div>
          <div><span className="text-accent font-bold uppercase tracking-wider text-[9px] mr-2">Phone:</span>{form.phone}</div>
          <div><span className="text-accent font-bold uppercase tracking-wider text-[9px] mr-2">P.O. Box:</span>{form.poBox}</div>
        </div>
      </div>
    </form>
  );
}

/* 9. PAGE BANNERS PANEL */
const PAGE_KEYS = [
  { id: 'services',  label: 'Services Page',  fallback: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1200&q=80' },
  { id: 'team',      label: 'Team Page',       fallback: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1200&q=80' },
  { id: 'contact',   label: 'Contact Page',    fallback: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1200&q=80' },
  { id: 'ppp',       label: 'PPP Page',        fallback: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1200&q=80' },
  { id: 'about',     label: 'About Page',      fallback: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1200&q=80' },
  { id: 'projects',  label: 'Projects Page',   fallback: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1200&q=80' },
];

function PageBannersPanel() {
  const [banners, setBanners] = useState<{ [key: string]: string }>({});
  const [saving, setSaving] = useState<string | null>(null);
  const [uploading, setUploading] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const ref = doc(db, 'settings', 'pageHeroes');
    const unsub = onSnapshot(ref, (snap) => {
      if (snap.exists()) setBanners(snap.data() as { [key: string]: string });
      setLoaded(true);
    }, () => setLoaded(true));
    return () => unsub();
  }, []);

  const saveBanner = async (pageId: string) => {
    setSaving(pageId);
    try {
      await setDoc(doc(db, 'settings', 'pageHeroes'), { ...banners }, { merge: true });
      alert(`${pageId} banner saved! Live website updated.`);
    } catch (err) {
      console.error(err);
      alert('Failed to save banner.');
    } finally {
      setSaving(null);
    }
  };

  const handleUpload = async (pageId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    setUploading(pageId);
    try {
      const file = e.target.files[0];
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', 'enviromate_unsigned');
      const res = await fetch('https://api.cloudinary.com/v1_1/dpu3sdksr/image/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.secure_url) {
        setBanners(prev => ({ ...prev, [pageId]: data.secure_url }));
      }
    } catch (err) {
      console.error(err);
      alert('Upload failed.');
    } finally {
      setUploading(null);
    }
  };

  if (!loaded) return <div className="font-sans text-sm text-dark/50 p-8">Loading banners...</div>;

  return (
    <div className="bg-white border border-gray-200 p-8 architectural-card shadow-sm space-y-8">
      <div>
        <h2 className="font-serif text-2xl font-bold text-dark">Page Hero Banners</h2>
        <p className="text-dark/60 font-sans text-xs mt-1">Upload or paste a URL for each page's hero background image. Changes go live immediately.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {PAGE_KEYS.map(({ id, label, fallback }) => {
          const currentImage = banners[id] || fallback;
          return (
            <div key={id} className="border border-gray-200 architectural-card overflow-hidden">
              {/* Preview thumbnail */}
              <div className="relative w-full h-32 bg-gray-100">
                <img src={currentImage} alt={label} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-dark/40 flex items-end p-3">
                  <span className="text-white text-[10px] font-bold uppercase tracking-widest">{label}</span>
                </div>
              </div>

              <div className="p-4 space-y-3">
                {/* URL input */}
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={banners[id] || ''}
                    onChange={(e) => setBanners(prev => ({ ...prev, [id]: e.target.value }))}
                    placeholder={fallback}
                    className="flex-1 bg-gray-50 border border-gray-200 px-3 py-2 text-[10px] font-mono focus:outline-none"
                  />
                  <label className={`cursor-pointer border border-gray-200 px-3 py-2 text-[10px] font-bold uppercase flex items-center space-x-1 ${uploading === id ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-gray-100 hover:bg-gray-200'}`}>
                    <Upload size={12} />
                    <span>{uploading === id ? '...' : 'Upload'}</span>
                    <input type="file" className="hidden" accept="image/*" disabled={uploading === id} onChange={(e) => handleUpload(id, e)} />
                  </label>
                </div>

                <button
                  onClick={() => saveBanner(id)}
                  disabled={saving === id}
                  className="architectural-btn w-full bg-primary text-white font-sans text-[10px] font-bold uppercase tracking-widest py-2 hover:bg-primary-dark transition-all flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Save size={12} />
                  <span>{saving === id ? 'Saving...' : `Save ${label}`}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
