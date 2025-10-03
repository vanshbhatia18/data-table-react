import React, { useEffect, useRef, useState } from 'react';
import { DataTable } from 'primereact/datatable';
import type { DataTableSelectionMultipleChangeEvent } from 'primereact/datatable';
import { Column } from 'primereact/column';
import axios from 'axios';
import { InputNumber } from 'primereact/inputnumber';
import type { InputNumberValueChangeEvent } from 'primereact/inputnumber';
import { OverlayPanel } from 'primereact/overlaypanel';
import { Button } from 'primereact/button';

interface Artwork {
  id: number;
  title: string;
  place_of_origin: string;
  artist_display: string;
  inscriptions: string;
  date_start: number;
  date_end: number;
}


interface PageInfo {
  first: number;
  rows: number;
}

function DataTablePage() {
  const op = useRef<OverlayPanel>(null);

  const [data, setData] = useState<Artwork[]>([]);

  const [isLoading, setLoading] = useState<boolean>(true);
  const [selectedId, setSelectedId] = useState<Set<number>>(new Set())
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [value, setValue] = useState<number>(0);
  const [pageInfo, setPageInfo] = useState<PageInfo>({
    first: 0,
    rows: 12
  });
  const currentPageSelection = data.filter((row) => selectedId.has(row.id))
  useEffect(() => {
    let cancelled = false
    axios
      .get(`https://api.artic.edu/api/v1/artworks?page=${pageInfo.first / pageInfo.rows + 1}`, {
        headers: { 'Content-Type': 'application/json' }
      })
      .then((dataObj) => {
        if (cancelled) {
          return
        }
        setData(dataObj.data.data);
        setTotalRecords(dataObj.data.pagination.total);
      }).catch((err) => {
        console.error('Error fetching data', err);
      }).finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })
    return () => {
      cancelled = true;
    };
  }, [pageInfo]);

  const onSelectionChange = (e: DataTableSelectionMultipleChangeEvent<Artwork[]>) => {
    const newSelectedItems = (e.value as Artwork[]) ?? [];
    const newSelectedIdsOnPage = new Set(newSelectedItems.map((r) => r.id));

    setSelectedId((prev) => {
      const updated = new Set(prev);

      // current page row ids
      const currentPageIds = data.map((d) => d.id);


      currentPageIds.forEach((id) => {
        if (newSelectedIdsOnPage.has(id)) {
          updated.add(id);
        } else {
          updated.delete(id);
        }
      });

      return updated;
    });
  };

  const remainingToSelect = Math.max(0, value - selectedId.size);

  const handleSubmit = () => {
    if (value <= 0) return;
    setSelectedId((prev) => {
      const updated = new Set(prev);

      const maxDataToSelect = Math.min(Math.max(0, value - prev.size), data.length);
      data.slice(0, maxDataToSelect).forEach((row) => updated.add(row.id))
      return updated
    }

    )



    op.current?.hide();
  };


  useEffect(() => {
    if (remainingToSelect > 0 && data.length > 0) {
      setSelectedId((prev) => {
        const updated = new Set(prev);
        const remDataValue = Math.min(remainingToSelect, data.length);

        data.slice(0, remDataValue).forEach((val) => updated.add(val.id))
        return updated
      })
    }
  }, [data]);

  const handlePageChange = (e: any) => {
    setPageInfo({
      first: e.first,
      rows: e.rows
    });
  };

  const codeHeaderTemplate = () => (
    <div className="flex items-center gap-1">
      <span>Code</span>
      <i className="pi pi-chevron-down cursor-pointer" onClick={(e) => op.current?.toggle(e)}></i>

      <OverlayPanel ref={op} dismissable>
        <div className="w-[245px] h-[150px] flex flex-col justify-between p-2">
          <InputNumber
            value={value}
            onValueChange={(e: InputNumberValueChangeEvent) => setValue(e.value ?? 0)}
            placeholder="Number of rows"
            className="p-inputnumber-sm w-full"
          />
          <Button className="self-end" onClick={handleSubmit}>Submit</Button>
        </div>
      </OverlayPanel>
    </div>
  );



  return isLoading ? (
    <div>Page Loading</div>
  ) : (
    <div className="p-4">


      <DataTable
        value={data}
        selection={currentPageSelection}
        onSelectionChange={onSelectionChange}
        selectionMode="multiple"
        dataKey="id"
        tableStyle={{ minWidth: '50rem' }}
        className="text-gray-700"
        stripedRows
        showGridlines
        scrollable
        scrollHeight="800px"
        paginator
        rows={pageInfo.rows}
        first={pageInfo.first}
        totalRecords={totalRecords}
        onPage={handlePageChange}
        lazy
      >
        <Column selectionMode="multiple" headerStyle={{ width: '3rem' }} />
        <Column field="id" header={codeHeaderTemplate} />
        <Column field="title" header="Title" />
        <Column field="place_of_origin" header="Place of Origin" />
        <Column field="artist_display" header="Artist Display" />
        <Column field="inscriptions" header="Inscriptions" />
        <Column field="date_start" header="Date Start" />
        <Column field="date_end" header="Date End" />
      </DataTable>
    </div>
  );
}

export default DataTablePage;
