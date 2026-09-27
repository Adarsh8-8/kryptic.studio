export interface WorkItem {
  id: string
  title: string
  category: string
  imageSrc?: string
  imageAlt?: string
}

export const workItems: WorkItem[] = [
  { id: 'project-01', title: 'Apex Motor — Launch Campaign', category: 'Advertising' },
  { id: 'project-02', title: 'Lumis Skincare — Product Film', category: 'Film Production' },
  { id: 'project-03', title: 'Forma Architecture — Brand Identity', category: 'Brand Identity' },
  { id: 'project-04', title: 'Orbital — 3D Product Visualisation', category: 'CGI & Motion' },
]
