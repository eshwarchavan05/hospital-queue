import { Patient } from '../models/Patient';
import { Doctor } from '../models/Doctor';

export const getAnalytics = async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
        totalToday,
        completedToday,
        emergenciesToday,
        departmentBreakdown,
        doctorWorkload,
        recentQueue,
    ] = await Promise.all([
        Patient.countDocuments({ createdAt: { $gte: today } }),
        Patient.countDocuments({ status: 'completed', updatedAt: { $gte: today } }),
        Patient.countDocuments({ emergency: true, createdAt: { $gte: today } }),
        Patient.aggregate([
            { $group: { _id: '$department', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
        ]),
        Doctor.find({}).lean(),
        Patient.find({ status: { $in: ['waiting', 'active'] } }).lean(),
    ]);

    // Busiest department
    const busiestDept = departmentBreakdown.length > 0
        ? { name: departmentBreakdown[0]._id, count: departmentBreakdown[0].count }
        : { name: 'N/A', count: 0 };

    // Avg wait time based on active queue size
    const avgWaitTime = recentQueue.length > 0
        ? Math.round(recentQueue.length * 9)
        : 0;

    // Per-doctor workload: count patients per doctorId
    const workloadMap: Record<string, number> = {};
    const patientsByDoctor = await Patient.aggregate([
        { $match: { status: { $in: ['active', 'completed'] } } },
        { $group: { _id: '$doctorId', count: { $sum: 1 } } },
    ]);
    patientsByDoctor.forEach((d) => {
        if (d._id) workloadMap[d._id] = d.count;
    });

    const doctorWorkloadFormatted = doctorWorkload.map(d => ({
        doctorId: d._id.toString(),
        name: d.name,
        department: d.department,
        patientsHandled: workloadMap[d._id.toString()] || 0,
        isAvailable: d.isAvailable,
    }));

    // Department trend (last 7 days buckets)
    const trend: { date: string; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
        const day = new Date();
        day.setDate(day.getDate() - i);
        day.setHours(0, 0, 0, 0);
        const nextDay = new Date(day);
        nextDay.setDate(nextDay.getDate() + 1);
        const count = await Patient.countDocuments({
            createdAt: { $gte: day, $lt: nextDay },
        });
        trend.push({
            date: day.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
            count,
        });
    }

    return {
        totalToday,
        completedToday,
        emergenciesToday,
        avgWaitTime,
        busiestDept,
        departmentBreakdown: departmentBreakdown.map(d => ({ dept: d._id, count: d.count })),
        doctorWorkload: doctorWorkloadFormatted,
        trend,
    };
};
