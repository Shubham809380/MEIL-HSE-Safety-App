import React from 'react';

export type Observation = {
    id: string;
    date: string;
    project: string;
    location: string;
    type: 'Unsafe Act' | 'Unsafe Condition' | 'Safety Observation';
    description: string;
    riskLevel: 'High' | 'Medium' | 'Low';
    actionTaken: string;
    reportedBy: string;
    status: 'Open' | 'Closed';
    isPendingSync?: boolean;
};

export type NearMiss = {
    id: string;
    date: string;
    project: string;
    location: string;
    type: 'Near Miss Incident';
    description: string;
    potentialSeverity: 'High' | 'Medium' | 'Low';
    actionTaken: string;
    reportedBy: string;
    isPendingSync?: boolean;
};

export type Training = {
    id: string;
    date: string;
    project: string;
    trainingType: 'Induction Training' | 'Daily Training Talk' | 'PEP Talk' | 'Special Technical Training';
    topic: string;
    durationHours: number;
    attendees: number;
    conductedBy: string;
    contractor?: string; // Specific to Induction Training
    isPendingSync?: boolean;
};

export type FirstAidCase = {
    id: string;
    date: string;
    project: string;
    personName: string;
    description: string;
    treatment: string;
    reportedBy: string;
    isPendingSync?: boolean;
};

export type SafetyAdvisoryWarning = {
    id: string;
    date: string;
    project: string;
    location: string;
    severity: 'High' | 'Medium' | 'Low';
    description: string;
    correctiveActions: string;
    issuedBy: string;
    isPendingSync?: boolean;
};

export type StopWorkOrder = {
    id: string;
    date: string;
    project: string;
    location: string;
    reason: string;
    actionsRequired: string;
    issuedBy: string;
    isPendingSync?: boolean;
};

export type DangerousOccurrence = {
    id: string;
    date: string;
    project: string;
    location: string;
    description: string;
    potentialConsequence: string;
    reportedBy: string;
    isPendingSync?: boolean;
};

export type SICMeeting = {
    id: string;
    date: string;
    project: string;
    attendees: string;
    discussionPoints: string;
    actionItems: string;
    isPendingSync?: boolean;
};

export type GoodPractice = {
    id: string;
    date: string;
    project: string;
    location: string;
    description: string;
    reportedBy: string;
    isPendingSync?: boolean;
};


export type AppData = {
    observations: Observation[];
    nearMisses: NearMiss[];
    trainings: Training[];
    firstAidCases: FirstAidCase[];
    safetyAdvisoryWarnings: SafetyAdvisoryWarning[];
    stopWorkOrders: StopWorkOrder[];
    dangerousOccurrences: DangerousOccurrence[];
    sicMeetings: SICMeeting[];
    goodPractices: GoodPractice[];
};