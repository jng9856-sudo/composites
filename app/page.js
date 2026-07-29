'use client';

import React, { useState } from 'react';
import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';
import { saveAs } from 'file-saver';

export default function Home() {
  const [docInfo, setDocInfo] = useState({
    docNum: 'KPXGC-R41-4726',
    prodName: 'KONION RS-108T',
    revNum: '1',
    regDate: '2026년 07월 28일',
    targetBatchKg: 1005.3,
    department: '케미칼생산팀'
  });

  const [materials, setMaterials] = useState([
    { code: 'D', name: 'Allyl alcohol', mw: 58.08, molarRatio: 1.0, weight: 141.43, note: '' },
    { code: 'C', name: 'CH3ONa', mw: 54.02, molarRatio: 0.002, weight: 0.3, note: '' },
    { code: 'B', name: 'EO', mw: 44.05, molarRatio: 8.0, weight: 858.57, note: '' },
    { code: 'A', name: 'K-600S', mw: 100.0, molarRatio: 0.02, weight: 5.0, note: '' }
  ]);

  const [flowSteps, setFlowSteps] = useState([
    { stepNum: 1, title: '원료사입', shape: 'circle', inputMaterial: 'Allyl alcohol\nCH3ONa', condition: '<준 비>\n: 사용할 중합조가 충분히 세척, 건조되어 있는가를 확인한다.\n1. 원료사입\n지시량의 Allyl alcohol과 CH3ONa를 사입한 후 교반을 실시한다.' },
    { stepNum: 2, title: '치 환', shape: 'circle', inputMaterial: '', condition: '2. 치 환\n0 kg/cm2G ↔ -1 kg/cm2G 로 질소감압치환을 3회 실시한 후 최종압력은 -1.0 kg/cm2G 로 한다' },
    { stepNum: 3, title: '승 온', shape: 'circle', inputMaterial: '', condition: '3. 승 온\n반응온도까지 승온한다.(130℃)' },
    { stepNum: 4, title: '반 응', shape: 'triangle_down', inputMaterial: 'EO ∇', condition: '4. 반 응\n아래의 조건으로 EO 반응을 실시한다.\n* 반응온도 : 130 ± 5℃\n* 반응압력 : 4 kg/cm2G 이하\n* 반응시간 : 지시량의 EO 사입 종료까지' },
    { stepNum: 5, title: '숙 성', shape: 'circle', inputMaterial: '', condition: '5. 숙 성\n지시량의 EO 사입이 종료되면 아래의 조건에서 숙성을 실시한다.\n* 숙성온도 : 130 ± 5℃\n* 숙성압력 : 4 kg/cm2G 이하\n* 숙성시간 : 동일온도에서 압력평형상태가 30분간 지속될 때 까지' }
  ]);

  const recalculateWeights = (updatedMaterials, targetTotal) => {
    const totalMwRatio = updatedMaterials.reduce((acc, m) => acc + ((Number(m.mw) || 0) * (Number(m.molarRatio) || 0)), 0);
    if (totalMwRatio === 0) return updatedMaterials;

    return updatedMaterials.map(m => {
      const computedWeight = ((m.mw * m.molarRatio / totalMwRatio) * targetTotal).toFixed(2);
      return { ...m, weight: parseFloat(computedWeight) };
    });
  };

  const handleMaterialChange = (index, field, value) => {
    const updated = [...materials];
    updated[index][field] = value;
    const recalculated = recalculateWeights(updated, docInfo.targetBatchKg);
    setMaterials(recalculated);
  };

  const getShapeSymbol = (shape) => {
    switch(shape) {
      case 'circle': return '◯';
      case 'triangle_down': return '∇';
      case 'diamond': return '◇';
      case 'square': return '□';
      default: return '◯';
    }
  };

  const generateDocx = async () => {
    try {
      const response = await fetch('/template.docx');
      if (!response.ok) {
        alert('public/template.docx 파일을 찾을 수 없습니다.');
        return;
      }
      const arrayBuffer = await response.arrayBuffer();
      const zip = new PizZip(arrayBuffer);
      const doc = new Docxtemplater(zip, { paragraphLoop: true, linebreaks: true });
      const totalWeight = materials.reduce((acc, m) => acc + (Number(m.weight) || 0), 0).toFixed(2);

      doc.render({
        doc_num: docInfo.docNum,
        prod_name: docInfo.prodName,
        rev_num: docInfo.revNum,
        reg_date: docInfo.regDate,
        department: docInfo.department,
        total_weight: totalWeight,
        materials: materials,
        steps: flowSteps.map(s => ({
          ...s,
          symbol: getShapeSymbol(s.shape)
        }))
      });

      const blob = doc.getZip().generate({
        type: 'blob',
        mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      });

      saveAs(blob, `${docInfo.prodName}_제조법문서.docx`);
    } catch (error) {
      console.error('문서 생성 실패:', error);
      alert('문서 생성 중 오류가 발생했습니다.');
    }
  };

  return (
    <main className="p-8 max-w-6xl mx-auto font-sans bg-slate-50 min-h-screen text-slate-800">
      <h1 className="text-3xl font-extrabold text-slate-900 mb-6">제조법 문서 자동 생성 시스템</h1>
      <button onClick={generateDocx} className="py-4 px-8 bg-emerald-600 text-white font-bold rounded-xl shadow-lg">
        📄 원본 MS Word (.docx) 양식 다운로드
      </button>
    </main>
  );
}
