--
-- PostgreSQL database dump
--

\restrict jkpLGOLIeVRfOA2bp6dVmMTLanZ8GfI5MyTjjyNz8OEwuGvz7eTWd9XYw2gA19D

-- Dumped from database version 16.15 (Ubuntu 16.15-0ubuntu0.24.04.1)
-- Dumped by pg_dump version 16.15 (Ubuntu 16.15-0ubuntu0.24.04.1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: enum_Appointments_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_Appointments_status" AS ENUM (
    'booked',
    'cancelled'
);


ALTER TYPE public."enum_Appointments_status" OWNER TO postgres;

--
-- Name: enum_Availabilities_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_Availabilities_status" AS ENUM (
    'available',
    'booked'
);


ALTER TYPE public."enum_Availabilities_status" OWNER TO postgres;

--
-- Name: enum_Users_role; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_Users_role" AS ENUM (
    'admin',
    'doctor',
    'patient'
);


ALTER TYPE public."enum_Users_role" OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: Appointments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Appointments" (
    id uuid NOT NULL,
    "patientId" uuid NOT NULL,
    "doctorId" uuid NOT NULL,
    "availabilityId" uuid NOT NULL,
    status public."enum_Appointments_status" DEFAULT 'booked'::public."enum_Appointments_status" NOT NULL,
    "cancelledAt" timestamp with time zone,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public."Appointments" OWNER TO postgres;

--
-- Name: Availabilities; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Availabilities" (
    id uuid NOT NULL,
    "doctorId" uuid NOT NULL,
    date date NOT NULL,
    "startTime" time without time zone NOT NULL,
    "endTime" time without time zone NOT NULL,
    status public."enum_Availabilities_status" DEFAULT 'available'::public."enum_Availabilities_status" NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public."Availabilities" OWNER TO postgres;

--
-- Name: Doctors; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Doctors" (
    id uuid NOT NULL,
    "userId" uuid NOT NULL,
    specialization character varying(255) NOT NULL,
    bio text,
    "isActive" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public."Doctors" OWNER TO postgres;

--
-- Name: SequelizeMeta; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."SequelizeMeta" (
    name character varying(255) NOT NULL
);


ALTER TABLE public."SequelizeMeta" OWNER TO postgres;

--
-- Name: Users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Users" (
    id uuid NOT NULL,
    name character varying(255) NOT NULL,
    email character varying(255) NOT NULL,
    password character varying(255) NOT NULL,
    role public."enum_Users_role" DEFAULT 'patient'::public."enum_Users_role" NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public."Users" OWNER TO postgres;

--
-- Data for Name: Appointments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Appointments" (id, "patientId", "doctorId", "availabilityId", status, "cancelledAt", "createdAt", "updatedAt") FROM stdin;
d36bc6dd-16df-493a-b7b3-5b98e8d6ac8a	827f8616-bb96-438d-874a-c046a84fa9d1	0b19aba4-69e7-4cb9-83cc-3354148d8f10	c0bc6702-1faf-41c3-becd-0c79c1f656df	booked	\N	2026-08-25 09:37:30.773+00	2026-08-25 09:37:30.773+00
88deb2fd-86e1-4a87-9332-0cb20663da3d	26e94131-27db-49dd-84c6-5fbb00d6e52b	0b19aba4-69e7-4cb9-83cc-3354148d8f10	bf5297b2-af64-41d1-ac58-a7b473c8bb14	booked	\N	2026-08-25 09:37:41.508+00	2026-08-25 09:37:41.508+00
6965829a-4a3b-44f7-ba62-f4469b1520bc	827f8616-bb96-438d-874a-c046a84fa9d1	0b19aba4-69e7-4cb9-83cc-3354148d8f10	883c78cf-8fad-4325-b666-7c1dc420aa59	cancelled	2026-08-25 09:38:28.955+00	2026-08-25 09:38:28.898+00	2026-08-25 09:38:28.955+00
\.


--
-- Data for Name: Availabilities; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Availabilities" (id, "doctorId", date, "startTime", "endTime", status, "createdAt", "updatedAt") FROM stdin;
c0bc6702-1faf-41c3-becd-0c79c1f656df	0b19aba4-69e7-4cb9-83cc-3354148d8f10	2026-08-26	09:00:00	09:30:00	booked	2026-08-25 09:36:15.585+00	2026-08-25 09:37:30.788+00
bf5297b2-af64-41d1-ac58-a7b473c8bb14	0b19aba4-69e7-4cb9-83cc-3354148d8f10	2026-08-26	09:30:00	10:00:00	booked	2026-08-25 09:36:15.585+00	2026-08-25 09:37:41.513+00
883c78cf-8fad-4325-b666-7c1dc420aa59	0b19aba4-69e7-4cb9-83cc-3354148d8f10	2026-08-27	10:00:00	10:30:00	available	2026-08-25 09:38:28.857+00	2026-08-25 09:38:28.956+00
\.


--
-- Data for Name: Doctors; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Doctors" (id, "userId", specialization, bio, "isActive", "createdAt", "updatedAt") FROM stdin;
0b19aba4-69e7-4cb9-83cc-3354148d8f10	b8f0a244-f923-4243-886b-c98e6d836503	Cardiology	Senior cardiologist with 10 years of experience.	t	2026-08-25 09:36:15.585+00	2026-08-25 09:36:15.585+00
414c2568-53e1-4526-8b3d-b4ebd035b9c1	51d1635d-884d-4df9-b735-84ded20d00d3	Dermatology	\N	t	2026-08-25 09:37:21.056+00	2026-08-25 09:37:21.056+00
\.


--
-- Data for Name: SequelizeMeta; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."SequelizeMeta" (name) FROM stdin;
20260101000001-create-users.js
20260101000002-create-doctors.js
20260101000003-create-availabilities.js
20260101000004-create-appointments.js
\.


--
-- Data for Name: Users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Users" (id, name, email, password, role, "createdAt", "updatedAt") FROM stdin;
08b7399b-0748-492a-bc00-5f315c9e91c3	System Admin	admin@clinic.test	$2b$10$RmIFU9HOCNGbi7iP60sj9eVEgkdvWSkkJJHcKRsudsoozsDW5XjJK	admin	2026-08-25 09:36:15.585+00	2026-08-25 09:36:15.585+00
b8f0a244-f923-4243-886b-c98e6d836503	Dr. Sara Ahmed	sara.ahmed@clinic.test	$2b$10$v/7vwSEXaDzwkqsQ0mwmju/4lCahMN/8iCp6vBEfyZ40lkkj6pVja	doctor	2026-08-25 09:36:15.585+00	2026-08-25 09:36:15.585+00
aa0238db-d761-4d29-bb31-b2b531631c76	John Patient	john.patient@clinic.test	$2b$10$yZe6TlbjMHvEAvj2J2GMDOP4A3xgw8RgRusrRBJh8ZGgHdAswSwKy	patient	2026-08-25 09:36:15.585+00	2026-08-25 09:36:15.585+00
827f8616-bb96-438d-874a-c046a84fa9d1	Alice Patient	alice@test.com	$2b$10$HuciXNFAETIWg9/naFcpAO4Uel2cudkvEh4UJ29ihwi/8NM9jZ57K	patient	2026-08-25 09:37:08.185+00	2026-08-25 09:37:08.185+00
51d1635d-884d-4df9-b735-84ded20d00d3	Dr. Omar Khaled	omar.khaled@clinic.test	$2b$10$.PG..Fp72s7.91UWEPbKROvieLgfLWRFE441O9cNhA31tN5N60DGO	doctor	2026-08-25 09:37:21.053+00	2026-08-25 09:37:21.053+00
26e94131-27db-49dd-84c6-5fbb00d6e52b	Bob Patient	bob@test.com	$2b$10$tuIv9xkQxrGU2YEceQsZ7Oyv50vFO8Pa0ATVoP4QUiJMd/ba1WLIS	patient	2026-08-25 09:37:35.802+00	2026-08-25 09:37:35.802+00
\.


--
-- Name: Appointments Appointments_availabilityId_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Appointments"
    ADD CONSTRAINT "Appointments_availabilityId_key" UNIQUE ("availabilityId");


--
-- Name: Appointments Appointments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Appointments"
    ADD CONSTRAINT "Appointments_pkey" PRIMARY KEY (id);


--
-- Name: Availabilities Availabilities_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Availabilities"
    ADD CONSTRAINT "Availabilities_pkey" PRIMARY KEY (id);


--
-- Name: Doctors Doctors_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Doctors"
    ADD CONSTRAINT "Doctors_pkey" PRIMARY KEY (id);


--
-- Name: Doctors Doctors_userId_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Doctors"
    ADD CONSTRAINT "Doctors_userId_key" UNIQUE ("userId");


--
-- Name: SequelizeMeta SequelizeMeta_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."SequelizeMeta"
    ADD CONSTRAINT "SequelizeMeta_pkey" PRIMARY KEY (name);


--
-- Name: Users Users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Users"
    ADD CONSTRAINT "Users_email_key" UNIQUE (email);


--
-- Name: Users Users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Users"
    ADD CONSTRAINT "Users_pkey" PRIMARY KEY (id);


--
-- Name: appointments_doctor_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX appointments_doctor_id ON public."Appointments" USING btree ("doctorId");


--
-- Name: appointments_patient_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX appointments_patient_id ON public."Appointments" USING btree ("patientId");


--
-- Name: availabilities_doctor_id_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX availabilities_doctor_id_date ON public."Availabilities" USING btree ("doctorId", date);


--
-- Name: doctors_specialization; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX doctors_specialization ON public."Doctors" USING btree (specialization);


--
-- Name: Appointments Appointments_availabilityId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Appointments"
    ADD CONSTRAINT "Appointments_availabilityId_fkey" FOREIGN KEY ("availabilityId") REFERENCES public."Availabilities"(id) ON DELETE CASCADE;


--
-- Name: Appointments Appointments_doctorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Appointments"
    ADD CONSTRAINT "Appointments_doctorId_fkey" FOREIGN KEY ("doctorId") REFERENCES public."Doctors"(id) ON DELETE CASCADE;


--
-- Name: Appointments Appointments_patientId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Appointments"
    ADD CONSTRAINT "Appointments_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES public."Users"(id) ON DELETE CASCADE;


--
-- Name: Availabilities Availabilities_doctorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Availabilities"
    ADD CONSTRAINT "Availabilities_doctorId_fkey" FOREIGN KEY ("doctorId") REFERENCES public."Doctors"(id) ON DELETE CASCADE;


--
-- Name: Doctors Doctors_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Doctors"
    ADD CONSTRAINT "Doctors_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."Users"(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict jkpLGOLIeVRfOA2bp6dVmMTLanZ8GfI5MyTjjyNz8OEwuGvz7eTWd9XYw2gA19D

