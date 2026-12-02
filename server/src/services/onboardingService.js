const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const DEFAULT_TASKS = [
  { name: 'Contract signed', category: 'ADMINISTRATIVE', assigned_to: 'HR Manager', due_offset: 3 },
  { name: 'ID documents collected', category: 'ADMINISTRATIVE', assigned_to: 'HR Manager', due_offset: 3 },
  { name: 'Bank account details collected', category: 'ADMINISTRATIVE', assigned_to: 'HR Manager', due_offset: 3 },
  { name: 'CNSS registration completed', category: 'ADMINISTRATIVE', assigned_to: 'HR Manager', due_offset: 3 },
  { name: 'CIMR registration completed (if applicable)', category: 'ADMINISTRATIVE', assigned_to: 'HR Manager', due_offset: 3 },
  
  { name: 'Company email created', category: 'IT', assigned_to: 'IT Team', due_offset: 1 },
  { name: 'Laptop/equipment assigned', category: 'IT', assigned_to: 'IT Team', due_offset: 1 },
  { name: 'System access granted (ERP, tools)', category: 'IT', assigned_to: 'IT Team', due_offset: 1 },
  { name: 'Badge/access card issued', category: 'IT', assigned_to: 'IT Team', due_offset: 1 },
  
  { name: 'Welcome meeting scheduled', category: 'FIRST_DAY', assigned_to: 'Direct Manager', due_offset: 0 },
  { name: 'Office tour completed', category: 'FIRST_DAY', assigned_to: 'Direct Manager', due_offset: 0 },
  { name: 'Team introduction done', category: 'FIRST_DAY', assigned_to: 'Direct Manager', due_offset: 0 },
  { name: 'Employee handbook given', category: 'FIRST_DAY', assigned_to: 'Direct Manager', due_offset: 0 },
  
  { name: 'HR policies reviewed', category: 'TRAINING', assigned_to: 'HR Manager', due_offset: 7 },
  { name: 'Role-specific training assigned', category: 'TRAINING', assigned_to: 'Direct Manager', due_offset: 7 },
  { name: 'First week schedule sent', category: 'TRAINING', assigned_to: 'Direct Manager', due_offset: 7 }
];

async function initiateOnboarding(candidateId, hireDate) {
  const tasksToCreate = DEFAULT_TASKS.map(task => {
    const dueDate = new Date(hireDate || new Date());
    dueDate.setDate(dueDate.getDate() + task.due_offset);
    
    return {
      candidateId,
      task_name: task.name,
      category: task.category,
      assigned_to: task.assigned_to,
      due_date: dueDate,
      status: 'PENDING'
    };
  });

  await prisma.onboardingTask.createMany({
    data: tasksToCreate
  });

  return tasksToCreate.length;
}

module.exports = {
  initiateOnboarding
};
