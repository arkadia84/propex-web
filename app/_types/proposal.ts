export interface IUserProposal {
  id: number;
  name: string | null;
  username: string;
}

export interface IProposalChoice {
  id: number;
  label: string;
  proposalId: number;
  createdAt: string;
  updatedAt: string;
  _count: {
    votes: number;
  };
}

import { DataProperty } from './property';

export interface IProposalDetail {
  id: number;
  title: string;
  votingPeriod: number;
  treshold: number;
  totalWeight: number;
  description: string;
  propertyId: number;
  userId: number;
  createdAt: string;
  updatedAt: string;
  property: DataProperty;
  user: {
    id: number;
    name: string | null;
    username: string;
  };
  choices: IProposalChoice[];
  endedAt: string;
}

export interface IProposal {
  id: number;
  title: string;
  votingPeriod: number;
  treshold: number;
  totalWeight: number;
  description: string;
  propertyId: number;
  userId: number;
  createdAt: string;
  updatedAt: string;
  user: IUserProposal;
  choices: IProposalChoice[];
  endedAt: string;
}

export interface IResponseProposalList {
  limit: number;
  count: number;
  total: number;
  page: number;
  totalPage: number;
  data: IProposal[];
}

export interface IResponseProposalListApi {
  status: number;
  code: string | null;
  message: string | null;
  data: IResponseProposalList;
} 

export interface IRequestProposal {
  title: string;
  votingPeriod: number;
  treshold: number;
  description: string;
  choices: string[];
  propertyId: number;
}


export interface IResponseCreateProposal {
  id: number;
  title: string;
  votingPeriod: number;
  treshold: number;
  totalWeight: number;
  description: string;
  propertyId: number;
  userId: number;
  createdAt: string;
  updatedAt: string;
  endedAt: string;
}

export interface IRequestProposalVote {
  proposalId: number;
  choiceId: number;
}

export interface IResponseCreateProposalVote {
  id: number;
  weight: number;
  choiceId: number;
  proposalId: number;
  userId: number;
  createdAt: string;
  updatedAt: string;
}
