import { useEffect, useState } from 'react';
import { jobService, Job, CreateJobDto } from '@/services/jobService';
import { customerService, Customer } from '@/services/customerService';
import { productService, Product } from '@/services/productService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Plus, Search, Edit, Trash2, Eye, Package } from 'lucide-react';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/contexts/AuthContext';

const jobSchema = z.object({
  customerId: z.string().min(1, 'Customer is required'),
  deviceName: z.string().min(1, 'Device name is required').max(200),
  problemDescription: z.string().min(1, 'Problem description is required').max(1000),
  assignedTechnician: z.string().min(1, 'Technician name is required').max(100),
  status: z.enum(['received', 'diagnosing', 'repairing', 'completed', 'cancelled']).optional(),
  notes: z.string().max(1000).optional(),
});

type JobFormData = z.infer<typeof jobSchema>;

export default function JobsPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [partsUsed, setPartsUsed] = useState<Array<{ productId: string; quantity: number }>>([]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<JobFormData>({
    resolver: zodResolver(jobSchema),
    defaultValues: {
      status: 'received',
    },
  });

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const data = await jobService.getAll({ status: statusFilter || undefined, page, limit: 20 });
      setJobs(data.jobs);
      setTotalPages(data.pagination.pages);
    } catch (error) {
      console.error('Failed to fetch jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomers = async () => {
    try {
      const data = await customerService.getAll({ limit: 1000 });
      setCustomers(data.customers);
    } catch (error) {
      console.error('Failed to fetch customers:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      const data = await productService.getAll({ limit: 1000 });
      setProducts(data.products);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    }
  };

  useEffect(() => {
    fetchJobs();
    if (showForm) {
      fetchCustomers();
      fetchProducts();
    }
  }, [statusFilter, page, showForm]);

  const onSubmit = async (data: JobFormData) => {
    try {
      const jobData: CreateJobDto = {
        ...data,
        partsUsed: partsUsed.map((part) => {
          const product = products.find((p) => p._id === part.productId);
          return {
            productId: part.productId,
            productName: product?.productName || '',
            quantity: part.quantity,
            unitPrice: product?.sellingPrice || 0,
          };
        }),
      };

      if (editingJob) {
        await jobService.update(editingJob._id, jobData);
      } else {
        await jobService.create(jobData);
      }
      reset();
      setShowForm(false);
      setEditingJob(null);
      setPartsUsed([]);
      fetchJobs();
    } catch (error: any) {
      console.error('Failed to save job:', error);
      alert(error.response?.data?.message || 'Failed to save job');
    }
  };

  const handleEdit = (job: Job) => {
    setEditingJob(job);
    const customerId = typeof job.customerId === 'object' ? job.customerId._id : job.customerId;
    reset({
      customerId: customerId as string,
      deviceName: job.deviceName,
      problemDescription: job.problemDescription,
      assignedTechnician: job.assignedTechnician,
      status: job.status as any,
      notes: job.notes || '',
    });
    setPartsUsed(
      job.partsUsed.map((part) => ({
        productId: part.productId as any,
        quantity: part.quantity,
      }))
    );
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this job?')) return;
    try {
      await jobService.delete(id);
      fetchJobs();
    } catch (error: any) {
      console.error('Failed to delete job:', error);
      alert(error.response?.data?.message || 'Failed to delete job');
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await jobService.updateStatus(id, status);
      fetchJobs();
    } catch (error: any) {
      console.error('Failed to update job status:', error);
      alert(error.response?.data?.message || 'Failed to update job status');
    }
  };

  const addPart = () => {
    setPartsUsed([...partsUsed, { productId: '', quantity: 1 }]);
  };

  const removePart = (index: number) => {
    setPartsUsed(partsUsed.filter((_, i) => i !== index));
  };

  const updatePart = (index: number, field: 'productId' | 'quantity', value: string | number) => {
    const updated = [...partsUsed];
    updated[index] = { ...updated[index], [field]: value };
    setPartsUsed(updated);
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      received: 'bg-cyan-500 text-white',
      diagnosing: 'bg-amber-500 text-white',
      repairing: 'bg-purple-500 text-white',
      completed: 'bg-emerald-500 text-white',
      cancelled: 'bg-red-500 text-white',
    };
    return styles[status] || 'bg-gray-500 text-white';
  };

  const isAdmin = user?.role === 'admin';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-white">Repair Jobs</h1>
          <p className="text-muted-foreground mt-2">Manage repair jobs and track progress</p>
        </div>
        {isAdmin && (
          <Button onClick={() => {
            setShowForm(true);
            setEditingJob(null);
            reset();
            setPartsUsed([]);
            fetchCustomers();
            fetchProducts();
          }}>
            <Plus className="w-4 h-4 mr-2" />
            Add Job
          </Button>
        )}
      </div>

      {/* Filters */}
      <Card className="bg-[#0a0a0a] border-[#1a1a1a]">
        <CardContent className="pt-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search jobs..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="pl-10"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">All Statuses</option>
              <option value="received">Received</option>
              <option value="diagnosing">Diagnosing</option>
              <option value="repairing">Repairing</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Form Modal */}
      {showForm && isAdmin && (
        <Card className="bg-[#0a0a0a] border-[#1a1a1a]">
          <CardHeader>
            <CardTitle className="text-white">{editingJob ? 'Edit Job' : 'Add Job'}</CardTitle>
            <CardDescription>
              {editingJob ? 'Update job information' : 'Create a new repair job'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="customerId">Customer *</Label>
                  <select
                    id="customerId"
                    {...register('customerId')}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="">Select a customer</option>
                    {customers.map((customer) => (
                      <option key={customer._id} value={customer._id}>
                        {customer.fullName} - {customer.phoneNumber}
                      </option>
                    ))}
                  </select>
                  {errors.customerId && (
                    <p className="text-sm text-destructive">{errors.customerId.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="assignedTechnician">Assigned Technician *</Label>
                  <Input id="assignedTechnician" {...register('assignedTechnician')} />
                  {errors.assignedTechnician && (
                    <p className="text-sm text-destructive">{errors.assignedTechnician.message}</p>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="deviceName">Device Name *</Label>
                <Input id="deviceName" {...register('deviceName')} />
                {errors.deviceName && (
                  <p className="text-sm text-destructive">{errors.deviceName.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="problemDescription">Problem Description *</Label>
                <textarea
                  id="problemDescription"
                  {...register('problemDescription')}
                  className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                />
                {errors.problemDescription && (
                  <p className="text-sm text-destructive">{errors.problemDescription.message}</p>
                )}
              </div>
              {editingJob && (
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <select
                    id="status"
                    {...register('status')}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="received">Received</option>
                    <option value="diagnosing">Diagnosing</option>
                    <option value="repairing">Repairing</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              )}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Parts Used</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addPart}>
                    <Package className="w-4 h-4 mr-2" />
                    Add Part
                  </Button>
                </div>
                {partsUsed.map((part, index) => (
                  <div key={index} className="flex gap-2 items-end">
                    <div className="flex-1 space-y-2">
                      <Label>Product</Label>
                      <select
                        value={part.productId}
                        onChange={(e) => updatePart(index, 'productId', e.target.value)}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <option value="">Select product</option>
                        {products.map((product) => (
                          <option key={product._id} value={product._id}>
                            {product.productName} (Stock: {product.quantityInStock})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="w-32 space-y-2">
                      <Label>Quantity</Label>
                      <Input
                        type="number"
                        min="1"
                        value={part.quantity}
                        onChange={(e) => updatePart(index, 'quantity', parseInt(e.target.value) || 1)}
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removePart(index)}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <textarea
                  id="notes"
                  {...register('notes')}
                  className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit">{editingJob ? 'Update' : 'Create'}</Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowForm(false);
                    setEditingJob(null);
                    reset();
                    setPartsUsed([]);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Table */}
      <Card className="bg-[#0a0a0a] border-[#1a1a1a]">
        <CardHeader>
          <CardTitle className="text-white">Job List</CardTitle>
          <CardDescription>All repair jobs</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Loading jobs...</div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No jobs found</div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Job ID</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Device</TableHead>
                      <TableHead>Technician</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Parts Used</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {jobs.map((job) => {
                      const customer = typeof job.customerId === 'object' ? job.customerId : null;
                      return (
                        <TableRow key={job._id}>
                          <TableCell className="font-medium font-mono">{job.jobId}</TableCell>
                          <TableCell>
                            {customer ? (
                              <div>
                                <div className="font-medium">{customer.fullName}</div>
                                <div className="text-sm text-muted-foreground">{customer.phoneNumber}</div>
                              </div>
                            ) : (
                              '-'
                            )}
                          </TableCell>
                          <TableCell className="max-w-xs truncate">{job.deviceName}</TableCell>
                          <TableCell>{job.assignedTechnician}</TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-2">
                              <span
                                className={`px-3 py-1.5 rounded-md text-xs font-semibold capitalize w-fit ${getStatusBadge(
                                  job.status
                                )}`}
                              >
                                {job.status}
                              </span>
                              {isAdmin && job.status !== 'completed' && job.status !== 'cancelled' && (
                                <select
                                  value={job.status}
                                  onChange={(e) => handleStatusChange(job._id, e.target.value)}
                                  className="text-xs border border-[#2a2a2a] bg-[#0a0a0a] text-white rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                                >
                                  <option value="received">Received</option>
                                  <option value="diagnosing">Diagnosing</option>
                                  <option value="repairing">Repairing</option>
                                  <option value="completed">Completed</option>
                                  <option value="cancelled">Cancelled</option>
                                </select>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            {job.partsUsed.length > 0 ? (
                              <div className="text-sm">
                                {job.partsUsed.length} part{job.partsUsed.length !== 1 ? 's' : ''}
                              </div>
                            ) : (
                              <span className="text-muted-foreground">None</span>
                            )}
                          </TableCell>
                          <TableCell className="text-sm">{formatDateTime(job.createdAt)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="ghost" size="icon">
                                <Eye className="w-4 h-4" />
                              </Button>
                              {isAdmin && (
                                <>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => handleEdit(job)}
                                  >
                                    <Edit className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => handleDelete(job._id)}
                                  >
                                    <Trash2 className="w-4 h-4 text-destructive" />
                                  </Button>
                                </>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <p className="text-sm text-muted-foreground">
                    Page {page} of {totalPages}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
